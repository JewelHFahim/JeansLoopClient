'use client';

import { Toaster, type ToasterProps } from 'sonner';
import { Check, AlertCircle, AlertTriangle, Info, Loader2, X } from 'lucide-react';

interface AppToasterProps {
  position?: ToasterProps['position'];
}

export function AppToaster({ position = 'top-center' }: AppToasterProps) {
  return (
    <Toaster
      position={position}
      gap={10}
      visibleToasts={3}
      duration={3500}
      closeButton
      offset={{ top: 16, right: 16, left: 16 }}
      mobileOffset={{ top: 12, right: 16, left: 16 }}
      toastOptions={{
        unstyled: true,
        classNames: {
          toast:
            'group w-full flex items-center gap-3 rounded-xl border backdrop-blur-md px-3.5 py-3 shadow-[0_14px_34px_-10px_rgba(0,0,0,0.18),0_2px_8px_-2px_rgba(0,0,0,0.08)] transition-all',
          default: 'bg-white/95 border-neutral-200/90 text-neutral-900',
          success: 'bg-emerald-50/95 border-emerald-300 text-emerald-950',
          error: 'bg-rose-50/95 border-rose-300 text-rose-950',
          warning: 'bg-amber-50/95 border-amber-300 text-amber-950',
          info: 'bg-sky-50/95 border-sky-300 text-sky-950',
          loading: 'bg-neutral-900/95 border-neutral-800 text-white',
          icon: '!w-7 !h-7 !m-0 shrink-0 flex items-center justify-center',
          content: 'flex-1 min-w-0 flex flex-col gap-0.5',
          title: 'text-[13px] font-semibold leading-snug tracking-[-0.01em] text-current',
          description: 'text-[12px] leading-relaxed text-current opacity-80',
          closeButton:
            '!static !transform-none !order-last !ml-auto !h-6 !w-6 !rounded-lg !border-0 !bg-transparent !text-current opacity-60 hover:opacity-100 hover:!bg-black/5 flex items-center justify-center shrink-0 transition-all cursor-pointer',
          actionButton:
            'ml-2 rounded-lg bg-black px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-neutral-800 transition-colors shrink-0',
          cancelButton:
            'ml-1 rounded-lg bg-black/10 px-2.5 py-1 text-[11px] font-semibold text-current hover:bg-black/15 transition-colors shrink-0',
        },
      }}
      icons={{
        success: (
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-500 text-white shadow-sm">
            <Check className="h-3.5 w-3.5 stroke-[2.6]" />
          </span>
        ),
        error: (
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-rose-500 text-white shadow-sm">
            <AlertCircle className="h-4 w-4 stroke-[2.2]" />
          </span>
        ),
        warning: (
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-amber-500 text-white shadow-sm">
            <AlertTriangle className="h-3.5 w-3.5 stroke-[2.2]" />
          </span>
        ),
        info: (
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-sky-500 text-white shadow-sm">
            <Info className="h-3.5 w-3.5 stroke-[2.2]" />
          </span>
        ),
        loading: (
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/15 text-white">
            <Loader2 className="h-3.5 w-3.5 animate-spin stroke-[2.2]" />
          </span>
        ),
        close: <X className="h-3.5 w-3.5" />,
      }}
    />
  );
}
