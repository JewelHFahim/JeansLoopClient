'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { Home, LayoutGrid, ShoppingCart, MessageSquare, User, X, ChevronRight } from 'lucide-react';
import { useCartStore } from '@/store/cart';
import { useAuthStore } from '@/store/auth';
import { useSettings } from '@/hooks/useSettings';
import { categoriesApi } from '@/lib/api';
import { buildWhatsAppUrl, cn } from '@/lib/utils';
import type { Category } from '@/lib/api-types';

interface MobileBottomNavProps {
  initialCategories?: Category[];
}

export function MobileBottomNav({ initialCategories = [] }: MobileBottomNavProps) {
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);
  const [isCategoryOpen, setIsCategoryOpen] = useState(false);

  const totalItems = useCartStore((state) => state.getTotalItems());
  const openDrawer = useCartStore((state) => state.openDrawer);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const { whatsappClean, phone, siteName } = useSettings();

  const { data: categories = initialCategories } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const res = await categoriesApi.getAll();
      return res.data.data;
    },
    initialData: initialCategories.length > 0 ? initialCategories : undefined,
    staleTime: 5 * 60 * 1000,
  });

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    setIsCategoryOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!isCategoryOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsCategoryOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isCategoryOpen]);

  const whatsappUrl = buildWhatsAppUrl(whatsappClean, phone, siteName);
  const isHomeActive = pathname === '/' && !isCategoryOpen;
  const isCategoryActive = isCategoryOpen || pathname === '/shop';
  const isAccountActive = (pathname === '/login' || pathname === '/account') && !isCategoryOpen;
  const accountHref = mounted && isAuthenticated ? '/account' : '/login';
  const accountLabel = mounted && isAuthenticated ? 'Account' : 'Login';

  return (
    <>
      {/* Category Bottom Sheet */}
      {isCategoryOpen && (
        <div
          className="fixed inset-0 z-40 md:hidden flex flex-col justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Browse Categories"
        >
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-[1px]"
            onClick={() => setIsCategoryOpen(false)}
          />
          <div className="relative z-10 mb-16 bg-white rounded-t-2xl border-t border-neutral-200 shadow-2xl max-h-[70vh] flex flex-col">
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-neutral-100">
              <span className="text-xs font-black uppercase tracking-widest text-black">
                Categories
              </span>
              <button
                type="button"
                onClick={() => setIsCategoryOpen(false)}
                aria-label="Close Categories"
                className="min-w-[44px] min-h-[44px] -mr-2 flex items-center justify-center text-neutral-500 hover:text-black"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="overflow-y-auto px-4 py-2 divide-y divide-neutral-100">
              <Link
                href="/shop"
                onClick={() => setIsCategoryOpen(false)}
                className="flex items-center justify-between py-3 px-1 text-sm font-bold text-black hover:text-neutral-600"
              >
                <span>Shop All Products</span>
                <ChevronRight className="h-4 w-4 text-neutral-400" />
              </Link>
              {categories.map((cat) => (
                <Link
                  key={cat._id}
                  href={`/shop?category=${encodeURIComponent(cat.slug)}`}
                  onClick={() => setIsCategoryOpen(false)}
                  className="flex items-center justify-between py-3 px-1 text-sm font-medium text-neutral-800 hover:text-black"
                >
                  <span>{cat.name}</span>
                  <ChevronRight className="h-4 w-4 text-neutral-400" />
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Fixed Mobile Bottom Navbar */}
      <nav
        aria-label="Mobile Bottom Navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white border-t border-neutral-200 shadow-[0_-4px_20px_rgba(0,0,0,0.06)] pb-[env(safe-area-inset-bottom)] print:hidden"
      >
        <div className="grid grid-cols-5 h-16">
          {/* Home */}
          <Link
            href="/"
            className={cn(
              'flex flex-col items-center justify-center gap-1 transition-colors',
              isHomeActive ? 'text-neutral-900 font-semibold' : 'text-neutral-500 font-medium'
            )}
          >
            <Home className="h-5 w-5" strokeWidth={isHomeActive ? 2.1 : 1.75} />
            <span className="text-[11px] leading-none">Home</span>
          </Link>

          {/* Category */}
          <button
            type="button"
            onClick={() => setIsCategoryOpen((prev) => !prev)}
            className={cn(
              'flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer',
              isCategoryActive ? 'text-neutral-900 font-semibold' : 'text-neutral-500 font-medium'
            )}
          >
            <LayoutGrid className="h-5 w-5" strokeWidth={isCategoryActive ? 2.1 : 1.75} />
            <span className="text-[11px] leading-none">Category</span>
          </button>

          {/* Cart */}
          <button
            type="button"
            onClick={() => {
              setIsCategoryOpen(false);
              openDrawer();
            }}
            className="flex flex-col items-center justify-center gap-1 text-neutral-700 font-medium transition-colors cursor-pointer"
          >
            <span data-cart-target="mobile" className="relative inline-flex">
              <ShoppingCart className="h-5 w-5" strokeWidth={1.75} />
              {mounted && totalItems > 0 && (
                <span className="absolute -right-2 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-amber-400 px-1 text-[9px] font-black text-black border border-black leading-none">
                  {totalItems}
                </span>
              )}
            </span>
            <span className="text-[11px] leading-none">Cart</span>
          </button>

          {/* Chat */}
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-col items-center justify-center gap-1 text-neutral-500 font-medium transition-colors"
          >
            <MessageSquare className="h-5 w-5 text-sky-500" strokeWidth={1.9} />
            <span className="text-[11px] leading-none">Chat</span>
          </a>

          {/* Login / Account */}
          <Link
            href={accountHref}
            className={cn(
              'flex flex-col items-center justify-center gap-1 transition-colors',
              isAccountActive ? 'text-neutral-900 font-semibold' : 'text-neutral-500 font-medium'
            )}
          >
            <User className="h-5 w-5" strokeWidth={isAccountActive ? 2.1 : 1.75} />
            <span className="text-[11px] leading-none">{accountLabel}</span>
          </Link>
        </div>
      </nav>
    </>
  );
}
