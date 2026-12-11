'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { X, Trash2, ShoppingBag, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useCartStore } from '@/store/cart';
import { formatPrice } from '@/lib/utils';

export function CartDrawer() {
  const isDrawerOpen = useCartStore((state) => state.isDrawerOpen);
  const closeDrawer = useCartStore((state) => state.closeDrawer);
  const [shouldRender, setShouldRender] = useState(isDrawerOpen);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (isDrawerOpen) {
      setShouldRender(true);
      let raf2 = 0;
      const raf1 = requestAnimationFrame(() => {
        raf2 = requestAnimationFrame(() => {
          setIsVisible(true);
        });
      });
      return () => {
        cancelAnimationFrame(raf1);
        cancelAnimationFrame(raf2);
      };
    }

    setIsVisible(false);
    const timer = window.setTimeout(() => {
      setShouldRender(false);
    }, 380);
    return () => window.clearTimeout(timer);
  }, [isDrawerOpen]);

  useEffect(() => {
    if (!isDrawerOpen) return;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeDrawer();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isDrawerOpen, closeDrawer]);

  if (!shouldRender) return null;

  return <CartDrawerPanel isVisible={isVisible} closeDrawer={closeDrawer} />;
}

function CartDrawerPanel({
  isVisible,
  closeDrawer,
}: {
  isVisible: boolean;
  closeDrawer: () => void;
}) {
  const items = useCartStore((state) => state.items);
  const removeItem = useCartStore((state) => state.removeItem);
  const updateQuantity = useCartStore((state) => state.updateQuantity);
  const getTotalPrice = useCartStore((state) => state.getTotalPrice);

  const subtotal = getTotalPrice();

  return (
    <div
      className={`fixed inset-0 z-50 flex justify-end ${isVisible ? 'pointer-events-auto' : 'pointer-events-none'}`}
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Bag"
    >
      {/* Backdrop */}
      <div
        className={`fixed inset-0 bg-black/50 transition-opacity duration-300 md:duration-[380ms] ease-out ${
          isVisible ? 'opacity-100' : 'opacity-0'
        }`}
        onClick={closeDrawer}
      />

      {/* Drawer Panel */}
      <aside
        className={`relative z-10 flex h-full w-full max-w-md flex-col bg-white border-l-2 border-black shadow-2xl will-change-transform transition-transform duration-300 md:duration-[380ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isVisible ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-black/15 px-5 py-4">
          <div className="flex items-center gap-2">
            <ShoppingBag className="h-4 w-4 text-black" />
            <h2 className="text-sm font-black uppercase tracking-wider text-black">
              Shopping Bag ({items.reduce((sum, i) => sum + i.quantity, 0)})
            </h2>
          </div>
          <button
            type="button"
            onClick={closeDrawer}
            aria-label="Close shopping bag"
            className="min-w-[44px] min-h-[44px] -mr-2 flex items-center justify-center text-neutral-500 hover:text-black hover:bg-neutral-100 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center p-8 text-center">
            <ShoppingBag className="h-10 w-10 text-neutral-300 mb-3" />
            <p className="text-sm font-black uppercase tracking-tight text-black mb-1">
              Your Bag Is Empty
            </p>
            <p className="text-xs text-neutral-500 mb-6">
              Add items from our collections to get started.
            </p>
            <Link href="/shop" onClick={closeDrawer}>
              <Button size="sm">Browse Collections</Button>
            </Link>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto divide-y divide-black/10 px-5">
              {items.map((item) => {
                const key = `${item.productId}_${item.variantSku}_${item.size}_${item.color}`;
                return (
                  <div key={key} className="flex gap-3.5 py-4">
                    <div className="relative h-20 w-16 shrink-0 bg-neutral-100 border border-black/15 overflow-hidden">
                      {item.image && (
                        <Image
                          src={item.image}
                          alt={item.name}
                          fill
                          sizes="64px"
                          className="object-cover"
                        />
                      )}
                    </div>

                    <div className="flex flex-1 flex-col justify-between min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-black truncate">{item.name}</p>
                          <p className="text-[10px] font-bold uppercase text-neutral-500 mt-0.5">
                            Size: {item.size}
                            {item.color && item.color !== 'Default' ? ` · ${item.color}` : ''}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            removeItem(item.productId, item.variantSku, item.size, item.color)
                          }
                          aria-label={`Remove ${item.name}`}
                          className="text-neutral-400 hover:text-red-600 p-0.5 transition-colors"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <div className="flex items-center justify-between pt-2">
                        <div className="inline-flex items-center h-7 border border-black/25 bg-white">
                          <button
                            type="button"
                            aria-label="Decrease quantity"
                            onClick={() =>
                              updateQuantity(
                                item.productId,
                                item.variantSku,
                                item.size,
                                item.color,
                                item.quantity - 1
                              )
                            }
                            className="w-6 h-full flex items-center justify-center text-xs hover:bg-neutral-100"
                          >
                            −
                          </button>
                          <span className="w-6 text-center text-[11px] font-bold tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            aria-label="Increase quantity"
                            onClick={() =>
                              updateQuantity(
                                item.productId,
                                item.variantSku,
                                item.size,
                                item.color,
                                item.quantity + 1
                              )
                            }
                            className="w-6 h-full flex items-center justify-center text-xs hover:bg-neutral-100"
                          >
                            +
                          </button>
                        </div>
                        <span className="text-xs font-black text-black">
                          {formatPrice(item.price * item.quantity)}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Footer */}
            <div className="border-t border-black/15 p-5 space-y-3 bg-neutral-50/70">
              <div className="flex items-center justify-between text-xs uppercase font-bold">
                <span className="text-neutral-500">Subtotal</span>
                <span className="text-base font-black text-black">{formatPrice(subtotal)}</span>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <Link href="/cart" onClick={closeDrawer}>
                  <Button variant="outline" className="w-full h-11 text-[11px]">
                    View Bag
                  </Button>
                </Link>
                <Link href="/checkout" onClick={closeDrawer}>
                  <Button className="w-full h-11 gap-1.5 text-[11px] shadow-none">
                    Checkout <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                </Link>
              </div>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
