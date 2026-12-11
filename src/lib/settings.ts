import { cache } from 'react';
import type { Category, SiteSettings } from './api-types';

export function getServerApiUrl(): string {
  return (
    process.env.INTERNAL_API_URL ||
    process.env.API_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    'http://localhost:5000/api/v1'
  );
}

export const DEFAULT_SETTINGS: SiteSettings = {
  title: process.env.NEXT_PUBLIC_SITE_NAME || 'Fire Cutter',
  tagline: 'Export Mens clothing',
  logo: '',
  email: 'jeansloop21@gmail.com',
  phone: '+8801733572774',
  address: 'Farmgate, Dhaka-1215',
  locationMapUrl: '',
  businessHours: '10:00 AM - 10:00 PM (Daily)',
  announcement: '',
  announcementEnabled: false,
  announcementLink: '',
  socialLinks: {
    facebook: 'https://www.facebook.com/jeansloop',
    instagram: '',
    youtube: '',
    whatsapp: '+8801733572774',
    tiktok: '',
  },
};

export interface SiteSettingsResult {
  settings: SiteSettings;
  isFallback: boolean;
}

export const fetchSiteSettingsWithStatus = cache(async (): Promise<SiteSettingsResult> => {
  try {
    const res = await fetch(`${getServerApiUrl()}/settings`, {
      cache: 'no-store',
    });
    if (!res.ok) {
      return { settings: DEFAULT_SETTINGS, isFallback: true };
    }
    const json = await res.json();
    if (!json?.data) {
      return { settings: DEFAULT_SETTINGS, isFallback: true };
    }
    return {
      settings: {
        ...DEFAULT_SETTINGS,
        ...json.data,
      },
      isFallback: false,
    };
  } catch {
    return { settings: DEFAULT_SETTINGS, isFallback: true };
  }
});

export const getSiteSettings = cache(async (): Promise<SiteSettings> => {
  const { settings } = await fetchSiteSettingsWithStatus();
  return settings;
});

export const getSiteCategories = cache(async (): Promise<Category[]> => {
  try {
    const res = await fetch(`${getServerApiUrl()}/categories`, {
      next: { revalidate: 60 },
    });
    if (!res.ok) return [];
    const json = await res.json();
    return Array.isArray(json.data) ? (json.data as Category[]) : [];
  } catch {
    return [];
  }
});
