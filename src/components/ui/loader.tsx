import * as React from 'react';
import { cn } from '@/lib/utils';

interface LoaderProps {
  className?: string;
  text?: string;
  variant?: 'inline' | 'page' | 'overlay' | 'dots';
}

/** Three bouncing dots */
function DotLoader({ className }: { className?: string }) {
  return (
    <span className={cn('dot-loader inline-flex items-end gap-[5px]', className)}>
      <span />
      <span />
      <span />
    </span>
  );
}

/** Layered round orbital spinner */
function OrbitalSpinner({ size = 'md' }: { size?: 'md' | 'lg' }) {
  const isLg = size === 'lg';
  return (
    <div className={cn('relative flex items-center justify-center', isLg ? 'w-12 h-12' : 'w-11 h-11')}>
      <div className="absolute inset-0 rounded-full border-[3px] border-black/10" />
      <div className="absolute inset-0 rounded-full border-[3px] border-transparent border-t-black border-r-black animate-[spin_0.85s_cubic-bezier(0.6,0.2,0.4,0.8)_infinite]" />
      <div
        className={cn(
          'absolute rounded-full border-[2px] border-transparent border-b-black/60 border-l-black/60 animate-[spin_1.2s_linear_infinite_reverse]',
          isLg ? 'inset-[7px]' : 'inset-[6px]'
        )}
      />
      <div className={cn('rounded-full bg-black animate-pulse', isLg ? 'w-2 h-2' : 'w-1.5 h-1.5')} />
    </div>
  );
}

/**
 * Unified Loader component.
 *
 * variant="inline"  → compact spinner + label (buttons, small contexts)
 * variant="dots"    → minimal three-dot bounce (inline, no text)
 * variant="page"    → centered full-section loader (route transitions)
 * variant="overlay" → fixed full-screen backdrop (blocking actions)
 */
export function Loader({ className, text, variant = 'inline' }: LoaderProps) {
  /* ── Full-screen overlay ───────────────────────────────── */
  if (variant === 'overlay') {
    return (
      <div
        className="fixed inset-0 z-[9998] flex flex-col items-center justify-center bg-white/80 backdrop-blur-[3px]"
        role="status"
        aria-live="polite"
        aria-label={text || 'Loading'}
      >
        <div className="flex flex-col items-center gap-4">
          <OrbitalSpinner size="lg" />
          {text && (
            <p className="text-[10px] font-black uppercase tracking-[0.3em] text-black">
              {text}
            </p>
          )}
        </div>
      </div>
    );
  }

  /* ── Centered page section loader ─────────────────────── */
  if (variant === 'page') {
    return (
      <div
        className={cn('min-h-[55vh] flex flex-col items-center justify-center gap-5 bg-white', className)}
        role="status"
        aria-live="polite"
        aria-label={text || 'Loading'}
      >
        <div className="flex flex-col items-center gap-4">
          <OrbitalSpinner size="md" />
          {text && (
            <p className="text-[10px] font-black uppercase tracking-[0.35em] text-black/60">
              {text}
            </p>
          )}
        </div>
      </div>
    );
  }

  /* ── Three bouncing dots ───────────────────────────────── */
  if (variant === 'dots') {
    return <DotLoader className={cn('text-black', className)} />;
  }

  /* ── Inline spinner (default) ─────────────────────────── */
  return (
    <span className={cn('inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-current', className)}>
      <span
        className="inline-block w-4 h-4 rounded-full border-[2px] border-current/20 border-t-current border-r-current animate-[spin_0.7s_linear_infinite]"
        aria-hidden="true"
      />
      {text && <span>{text}</span>}
    </span>
  );
}

export { DotLoader };
