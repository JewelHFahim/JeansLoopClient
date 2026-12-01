'use client';

import Image from 'next/image';
import { ShieldCheck, Sparkles, Truck } from 'lucide-react';
import { useSettings } from '@/hooks/useSettings';

interface AuthVisualPanelProps {
  headline: string;
  description: string;
  imageUrl?: string;
}

export function AuthVisualPanel({
  headline,
  description,
  imageUrl = '/images/auth-denim.jpg',
}: AuthVisualPanelProps) {
  const { siteName } = useSettings();

  return (
    <div className="relative hidden lg:flex lg:col-span-5 flex-col justify-between bg-neutral-950 text-white p-8 overflow-hidden border-r-2 border-black">
      <Image
        src={imageUrl}
        alt={`${siteName} Collection`}
        fill
        sizes="(max-width: 1024px) 0vw, 42vw"
        className="object-cover opacity-55"
      />

      {/* Abstract geometric architectural overlay */}
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-25 pointer-events-none"
        style={{
          backgroundImage:
            'radial-gradient(circle at 80% 20%, rgba(251, 191, 36, 0.45) 0%, transparent 45%), linear-gradient(to right, rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.08) 1px, transparent 1px)',
          backgroundSize: '100% 100%, 36px 36px, 36px 36px',
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/55 to-black/30" />

      {/* Top Tag */}
      <div className="relative z-10 flex items-center justify-between">
        <span className="inline-block bg-amber-400 text-black text-[9px] font-black uppercase tracking-[0.25em] px-2.5 py-1 border border-black">
          {siteName} Club
        </span>
        <span className="text-[10px] font-mono uppercase tracking-widest text-white/60">
          Est. Dhaka
        </span>
      </div>

      {/* Center Editorial Copy */}
      <div className="relative z-10 my-auto py-8 space-y-4">
        <div className="w-12 h-1 bg-amber-400" />
        <h2 className="text-3xl font-black uppercase tracking-tight leading-[1.08] text-white">
          {headline}
        </h2>
        <p className="text-xs text-neutral-300 leading-relaxed">{description}</p>
      </div>

      {/* Bottom Perks */}
      <div className="relative z-10 space-y-2.5 border-t border-white/15 pt-5 text-[11px] text-neutral-200">
        <div className="flex items-center gap-2.5">
          <Truck className="h-3.5 w-3.5 text-amber-400 shrink-0" />
          <span>Real-time order tracking &amp; history</span>
        </div>
        <div className="flex items-center gap-2.5">
          <Sparkles className="h-3.5 w-3.5 text-amber-400 shrink-0" />
          <span>Faster 1-tap checkout on future orders</span>
        </div>
        <div className="flex items-center gap-2.5">
          <ShieldCheck className="h-3.5 w-3.5 text-amber-400 shrink-0" />
          <span>Exclusive member offers &amp; restock alerts</span>
        </div>
      </div>
    </div>
  );
}
