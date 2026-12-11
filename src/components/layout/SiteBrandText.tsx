'use client';

import { useSettings } from '@/hooks/useSettings';

export function SiteBrandText({ fallback }: { fallback: string }) {
  const { siteName, hasLiveSettings } = useSettings();
  return <>{(hasLiveSettings ? siteName : fallback).toUpperCase()}</>;
}
