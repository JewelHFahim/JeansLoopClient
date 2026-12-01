import type {
  Product,
  Category,
  Order,
  TrackedOrder,
  UserProfile,
  Slider,
  SiteSettings,
  ApiResponse,
  PaginatedResponse,
  Review,
  ReviewsResponse,
} from './api-types';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1';

interface RequestOptions {
  params?: Record<string, unknown>;
}

interface HttpError extends Error {
  response?: {
    status: number;
    data: any;
  };
}

function buildUrl(path: string, params?: Record<string, unknown>): string {
  const base = path.startsWith('http') ? path : `${API_URL}${path}`;
  if (!params) return base;
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '') {
      search.set(key, String(value));
    }
  }
  const qs = search.toString();
  return qs ? `${base}?${qs}` : base;
}

function getStoredToken(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return localStorage.getItem('token');
  } catch {
    return null;
  }
}

let isRefreshing = false;
let failedQueue: Array<{
  resolve: (token: string | null) => void;
  reject: (reason?: unknown) => void;
}> = [];

const processQueue = (error: unknown, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

async function request<T>(
  method: 'GET' | 'POST' | 'PUT' | 'DELETE',
  path: string,
  body?: unknown,
  options?: RequestOptions,
  retried = false
): Promise<{ data: T }> {
  const url = buildUrl(path, options?.params);
  const headers: Record<string, string> = {};
  const token = getStoredToken();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  const res = await fetch(url, {
    method,
    headers,
    credentials: 'include',
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  let parsed: any = null;
  const contentType = res.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    parsed = await res.json().catch(() => null);
  } else {
    const text = await res.text().catch(() => '');
    parsed = text ? { message: text } : null;
  }

  if (res.status === 401 && !retried && typeof window !== 'undefined') {
    if (path.includes('/auth/login') || path.includes('/auth/refresh')) {
      try {
        localStorage.removeItem('token');
      } catch {}
      const err: HttpError = new Error(parsed?.message || 'Unauthorized');
      err.response = { status: res.status, data: parsed };
      throw err;
    }

    if (isRefreshing) {
      const newToken = await new Promise<string | null>((resolve, reject) => {
        failedQueue.push({ resolve, reject });
      });
      if (newToken) {
        return request<T>(method, path, body, options, true);
      }
    }

    isRefreshing = true;
    try {
      const refreshRes = await fetch(`${API_URL}/auth/refresh`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: '{}',
      });

      if (!refreshRes.ok) {
        const refreshData = await refreshRes.json().catch(() => null);
        const refreshErr: HttpError = new Error(refreshData?.message || 'Session expired');
        refreshErr.response = { status: refreshRes.status, data: refreshData };
        throw refreshErr;
      }

      const refreshJson: ApiResponse<{ token: string }> = await refreshRes.json();
      const newToken = refreshJson.data.token;
      try {
        localStorage.setItem('token', newToken);
      } catch {}
      processQueue(null, newToken);
      return request<T>(method, path, body, options, true);
    } catch (refreshError) {
      processQueue(refreshError, null);
      try {
        localStorage.removeItem('token');
      } catch {}
      throw refreshError;
    } finally {
      isRefreshing = false;
    }
  }

  if (!res.ok) {
    const err: HttpError = new Error(parsed?.message || `Request failed (${res.status})`);
    err.response = { status: res.status, data: parsed };
    throw err;
  }

  return { data: parsed as T };
}

export const apiClient = {
  get: <T>(path: string, options?: RequestOptions) => request<T>('GET', path, undefined, options),
  post: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    request<T>('POST', path, body, options),
  put: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    request<T>('PUT', path, body, options),
  delete: <T>(path: string, options?: RequestOptions) =>
    request<T>('DELETE', path, undefined, options),
};

// ─── Typed API Client Endpoints ─────────────────────────

export const authApi = {
  login: (data: { email: string; password: string }) =>
    apiClient.post<ApiResponse<{ user: UserProfile; token: string }>>('/auth/login', data),
  register: (data: { name: string; email: string; phone: string; password: string }) =>
    apiClient.post<ApiResponse<{ user: UserProfile; token: string }>>('/auth/register', data),
  logout: () => apiClient.post<ApiResponse<null>>('/auth/logout'),
  getProfile: () => apiClient.get<ApiResponse<UserProfile>>('/auth/profile'),
  updateProfile: (data: Partial<UserProfile>) =>
    apiClient.put<ApiResponse<UserProfile>>('/auth/profile', data),
  changePassword: (data: { currentPassword: string; newPassword: string }) =>
    apiClient.put<ApiResponse<null>>('/auth/password', data),
};

export const productsApi = {
  getAll: (params?: Record<string, unknown>) =>
    apiClient.get<PaginatedResponse<Product>>('/products', { params }),
  getBySlug: (slug: string) => apiClient.get<ApiResponse<Product>>(`/products/${slug}`),
  getSizes: (category?: string) =>
    apiClient.get<ApiResponse<string[]>>('/products/sizes', { params: { category } }),
};

export const categoriesApi = {
  getAll: () => apiClient.get<ApiResponse<Category[]>>('/categories'),
};

export const ordersApi = {
  create: (data: Record<string, unknown>) =>
    apiClient.post<ApiResponse<{ order: Order }>>('/orders', data),
  track: (orderId: string, phone: string) =>
    apiClient.get<ApiResponse<TrackedOrder>>('/orders/track', {
      params: { orderId, phone },
    }),
  getMyOrders: () => apiClient.get<ApiResponse<Order[]>>('/orders/myorders'),
  getById: (id: string) => apiClient.get<ApiResponse<Order>>(`/orders/${id}`),
};

export const couponsApi = {
  validate: (code: string, amount: number) =>
    apiClient.post<ApiResponse<{ id: string; code: string; type: string; value: number; discountAmount: number }>>(
      '/coupons/validate',
      { code, amount }
    ),
};

export const slidersApi = {
  getActive: () => apiClient.get<ApiResponse<Slider[]>>('/sliders/active'),
};

export const settingsApi = {
  get: () => apiClient.get<ApiResponse<SiteSettings>>('/settings'),
};

export const reviewsApi = {
  getByProduct: (
    productIdOrSlug: string,
    params?: { rating?: number; sort?: string; page?: number; limit?: number }
  ) =>
    apiClient.get<ApiResponse<ReviewsResponse>>(`/reviews/product/${productIdOrSlug}`, { params }),
  create: (data: {
    productId: string;
    name: string;
    email?: string;
    rating: number;
    title: string;
    comment: string;
    fit?: 'true_to_size' | 'runs_small' | 'runs_large';
  }) => apiClient.post<ApiResponse<Review>>('/reviews', data),
  voteHelpful: (reviewId: string) =>
    apiClient.post<ApiResponse<Review>>(`/reviews/${reviewId}/helpful`),
};
