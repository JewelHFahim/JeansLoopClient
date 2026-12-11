import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import type { Product } from './api-types';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPrice(price: number): string {
  return `৳${price.toLocaleString()}`;
}

export function buildWhatsAppUrl(
  whatsappClean?: string,
  phone?: string,
  siteName?: string
): string {
  let targetNumber = whatsappClean || '';
  if (!targetNumber && phone) {
    targetNumber = String(phone).replace(/\D/g, '');
  }
  if (!targetNumber) {
    targetNumber = '8801911209322';
  }
  if (typeof targetNumber === 'string' && targetNumber.startsWith('01') && targetNumber.length === 11) {
    targetNumber = '88' + targetNumber;
  }

  const message = encodeURIComponent(
    `Hello ${siteName || 'Fire Cutter'}, I would like to inquire about your products.`
  );
  return `https://wa.me/${targetNumber}?text=${message}`;
}

/** Split a brand title into primary and secondary portions for two-tone wordmark styling. */
export function splitBrandTitle(title: string): [string, string] {
  const trimmed = title.trim();
  if (!trimmed) return ['', ''];

  const spaceIndex = trimmed.search(/\s+/);
  if (spaceIndex > 0) {
    return [trimmed.slice(0, spaceIndex), trimmed.slice(spaceIndex)];
  }

  const camelMatch = trimmed.slice(1).search(/[A-Z]/);
  if (camelMatch >= 0) {
    const splitAt = camelMatch + 1;
    return [trimmed.slice(0, splitAt), trimmed.slice(splitAt)];
  }

  if (trimmed.length >= 2) {
    const mid = Math.ceil(trimmed.length / 2);
    return [trimmed.slice(0, mid), trimmed.slice(mid)];
  }

  return [trimmed, ''];
}

/** Strip detail-only product fields before serializing card lists into RSC/client props. */
export function toCardProduct(p: Product): Product {
  return {
    _id: p._id,
    name: p.name,
    slug: p.slug,
    color: p.color,
    description: '',
    highlights: [],
    price: p.price,
    comparePrice: p.comparePrice,
    discountAmount: p.discountAmount,
    discountPercentage: p.discountPercentage,
    discountedPrice: p.discountedPrice,
    category: p.category,
    images: p.images?.slice(0, 1) || [],
    variants: (p.variants || []).map((v) => ({
      sku: v.sku,
      size: v.size,
      color: v.color,
      price: v.price,
      stock: v.stock,
    })),
    sizeChart: [],
    isDraft: p.isDraft,
    createdAt: p.createdAt,
    updatedAt: p.updatedAt,
  };
}
