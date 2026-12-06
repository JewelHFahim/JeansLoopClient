export interface FlyToCartOptions {
  sourceElement?: HTMLElement | null;
}

const BAG_ICON_SVG = `
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#000000" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
    <path d="M3 6h18" />
    <path d="M16 10a4 4 0 0 1-8 0" />
  </svg>
`;

/** Ease-in-out cubic curve for smooth acceleration and magnetic deceleration. */
function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

/**
 * Animates a styled shopping bag icon flying along a smooth Bezier arc
 * from the add-to-cart button into the currently visible cart icon.
 */
export function flyToCart({ sourceElement }: FlyToCartOptions): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  if (!sourceElement) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const targets = Array.from(document.querySelectorAll<HTMLElement>('[data-cart-target]'));
  const targetEl = targets.find((el) => {
    const rect = el.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0;
  });

  if (!targetEl || typeof targetEl.animate !== 'function') return;

  const sourceRect = sourceElement.getBoundingClientRect();
  const targetRect = targetEl.getBoundingClientRect();
  const size = 42;

  const startX = sourceRect.left + sourceRect.width / 2 - size / 2;
  const startY = sourceRect.top + sourceRect.height / 2 - size / 2;
  const endX = targetRect.left + targetRect.width / 2 - size / 2;
  const endY = targetRect.top + targetRect.height / 2 - size / 2;

  const deltaX = endX - startX;
  const deltaY = endY - startY;

  // Quadratic Bezier control point so the bag lifts upward into a natural arc
  const ctrlX = deltaX * 0.35;
  const ctrlY = Math.min(-75, Math.min(0, deltaY) - 65);

  const flyer = document.createElement('div');
  flyer.setAttribute('aria-hidden', 'true');
  Object.assign(flyer.style, {
    position: 'fixed',
    left: `${startX}px`,
    top: `${startY}px`,
    width: `${size}px`,
    height: `${size}px`,
    zIndex: '9999',
    pointerEvents: 'none',
    borderRadius: '9999px',
    border: '2px solid #000000',
    background: 'linear-gradient(135deg, #fde047 0%, #fbbf24 55%, #f59e0b 100%)',
    boxShadow: '0 10px 24px rgba(245, 158, 11, 0.42), 0 4px 10px rgba(0, 0, 0, 0.22)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    willChange: 'transform, opacity',
  });
  flyer.innerHTML = BAG_ICON_SVG;

  document.body.appendChild(flyer);

  let cleaned = false;
  const cleanup = () => {
    if (cleaned) return;
    cleaned = true;
    flyer.remove();
  };

  // Sample continuous Bezier keyframes so velocity and curvature have zero midpoint hitch
  const steps = 30;
  const keyframes: Keyframe[] = [];
  for (let i = 0; i <= steps; i++) {
    const u = i / steps;
    const t = easeInOutCubic(u);
    const inv = 1 - t;
    const x = 2 * inv * t * ctrlX + t * t * deltaX;
    const y = 2 * inv * t * ctrlY + t * t * deltaY;
    const scale = 0.8 + 0.42 * Math.sin(t * Math.PI) - 0.45 * t;
    const rotate = -10 * Math.sin(t * Math.PI);
    const opacity = t > 0.84 ? 1 - ((t - 0.84) / 0.16) * 0.7 : 1;

    keyframes.push({
      transform: `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) scale(${scale.toFixed(3)}) rotate(${rotate.toFixed(2)}deg)`,
      opacity: Number(opacity.toFixed(3)),
      offset: u,
    });
  }

  const flight = flyer.animate(keyframes, {
    duration: 720,
    easing: 'linear',
    fill: 'forwards',
  });

  flight.onfinish = () => {
    cleanup();
    targetEl.animate(
      [
        { transform: 'scale(1)' },
        { transform: 'scale(1.26)', offset: 0.4 },
        { transform: 'scale(0.94)', offset: 0.75 },
        { transform: 'scale(1)' },
      ],
      {
        duration: 360,
        easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
      }
    );
  };
  flight.oncancel = cleanup;

  window.setTimeout(cleanup, 1000);
}
