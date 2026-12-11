'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { categoriesApi, settingsApi } from '@/lib/api';
import type { Category, SiteSettings } from '@/lib/api-types';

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

export function useSettings() {
  const { data: settingsRes, isLoading } = useQuery({
    queryKey: ['site-settings'],
    queryFn: async () => {
      const res = await settingsApi.get();
      return res.data.data;
    },
    staleTime: 30 * 1000,
  });

  const hasLiveSettings = Boolean(settingsRes);
  const settings: SiteSettings = {
    ...DEFAULT_SETTINGS,
    ...(settingsRes || {}),
  };

  const siteName = settings.title || DEFAULT_SETTINGS.title;
  const tagline = settings.tagline || DEFAULT_SETTINGS.tagline;
  const email = settings.email || DEFAULT_SETTINGS.email;
  const phone = settings.phone || DEFAULT_SETTINGS.phone;
  const address = settings.address || DEFAULT_SETTINGS.address;
  const businessHours = settings.businessHours || DEFAULT_SETTINGS.businessHours;
  const logo = settings.logo || '';
  const announcement = settings.announcement || '';
  const announcementEnabled = settings.announcementEnabled !== false;
  const announcementLink = settings.announcementLink || '';
  const locationMapUrl = settings.locationMapUrl || '';

  // Clean WhatsApp number (e.g. 8801911209322)
  const rawWhatsapp = settings.socialLinks?.whatsapp || phone || '';
  let whatsappClean = (rawWhatsapp ? String(rawWhatsapp) : '').replace(/\D/g, '');
  if (whatsappClean.startsWith('01') && whatsappClean.length === 11) {
    whatsappClean = '88' + whatsappClean;
  }

  const socialLinks = {
    facebook: settings.socialLinks?.facebook || '',
    instagram: settings.socialLinks?.instagram || '',
    youtube: settings.socialLinks?.youtube || '',
    whatsapp: settings.socialLinks?.whatsapp || '',
    tiktok: settings.socialLinks?.tiktok || '',
  };

  return {
    settings,
    hasLiveSettings,
    isLoading,
    siteName,
    tagline,
    email,
    phone,
    address,
    businessHours,
    logo,
    announcement,
    announcementEnabled,
    announcementLink,
    locationMapUrl,
    whatsapp: rawWhatsapp,
    whatsappClean,
    socialLinks,
  };
}

/**
 * Shared categories hook that preserves SSR-seeded initialData without
 * triggering duplicate client hydration fetches.
 */
export function useCategories(initialCategories: Category[] = []) {
  const [seededAt] = useState(() => (initialCategories.length > 0 ? Date.now() : undefined));

  const { data = initialCategories } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const res = await categoriesApi.getAll();
      return res.data.data;
    },
    initialData: initialCategories.length > 0 ? initialCategories : undefined,
    initialDataUpdatedAt: seededAt,
    staleTime: 5 * 60 * 1000,
    refetchOnMount: false,
  });

  return data;
}
