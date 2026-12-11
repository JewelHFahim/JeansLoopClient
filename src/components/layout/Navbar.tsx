'use client';

import { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { ShoppingCart, User, Menu, LogOut, X, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useCartStore } from '@/store/cart';
import { useAuthStore } from '@/store/auth';
import { useCategories, useSettings } from '@/hooks/useSettings';
import { splitBrandTitle } from '@/lib/utils';
import type { Category } from '@/lib/api-types';

const DEFAULT_NAV_LINKS = [
  { slug: 'jeans', label: 'Jeans' },
  { slug: 'twill', label: 'Twill' },
  { slug: 'formal', label: 'Formal' },
];

function buildNavLinks(categories: Category[]) {
  const source =
    categories.length > 0
      ? categories.slice(0, 4).map((c) => ({ slug: c.slug, label: c.name }))
      : DEFAULT_NAV_LINKS;

  return [
    ...source.map((c) => ({
      href: `/shop?category=${encodeURIComponent(c.slug)}`,
      slug: c.slug.toLowerCase(),
      label: c.label,
    })),
    { href: '/shop', slug: '', label: 'Shop All' },
  ];
}

function DesktopNavLinks({ categories }: { categories: Category[] }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const category = (searchParams.get('category') || '').toLowerCase();
  const links = buildNavLinks(categories);

  return (
    <div className="hidden items-center gap-8 md:flex">
      {links.map((link) => {
        const isActive = link.slug
          ? pathname === '/shop' && category === link.slug
          : pathname === '/shop' && !category;

        return (
          <Link
            key={link.href}
            href={link.href}
            className={`uppercase tracking-widest text-[11px] transition-colors pb-0.5 border-b-2 ${
              isActive
                ? 'font-black border-black text-black'
                : 'font-bold border-transparent text-black hover:text-neutral-500'
            }`}
          >
            {link.label}
          </Link>
        );
      })}
    </div>
  );
}

function DesktopNavLinksFallback({ categories }: { categories: Category[] }) {
  const links = buildNavLinks(categories);

  return (
    <div className="hidden items-center gap-8 md:flex">
      {links.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          className="text-black font-bold uppercase tracking-widest text-[11px] hover:text-neutral-500 transition-colors pb-0.5 border-b-2 border-transparent"
        >
          {link.label}
        </Link>
      ))}
    </div>
  );
}

interface NavbarProps {
  initialBrandTitle?: string;
  initialTagline?: string;
  initialLogo?: string;
  initialCategories?: Category[];
}

export function Navbar({
  initialBrandTitle,
  initialTagline,
  initialLogo,
  initialCategories = [],
}: NavbarProps = {}) {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const totalItems = useCartStore((state) => state.getTotalItems());
  const openDrawer = useCartStore((state) => state.openDrawer);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const logout = useAuthStore((state) => state.logout);
  const {
    siteName: clientTitle,
    tagline: clientTagline,
    logo: clientLogo,
    hasLiveSettings,
  } = useSettings();
  const categories = useCategories(initialCategories);

  const brandTitle = hasLiveSettings ? clientTitle : initialBrandTitle || clientTitle || 'Fire Cutter';
  const [brandFirst, brandSecond] = splitBrandTitle(brandTitle);
  const brandTagline = hasLiveSettings ? clientTagline : initialTagline || clientTagline || 'Export Mens clothing';
  const logo = hasLiveSettings ? clientLogo : initialLogo || clientLogo || '';
  const navLinks = buildNavLinks(categories);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    setIsSearchOpen(false);
    setIsMenuOpen(false);
    if (trimmed) {
      router.push(`/shop?keyword=${encodeURIComponent(trimmed)}`);
    } else {
      router.push('/shop');
    }
  };

  return (
    <nav className="site-navbar sticky top-0 z-50 border-b border-black/10 bg-white/95">
      <div className="container mx-auto flex h-14 md:h-16 items-center justify-between px-4">
        {/* Brand */}
        <Link href="/" className="flex flex-col items-start justify-center group gap-0.5">
          {logo ? (
            <div className="h-7 md:h-8 w-auto">
              <img
                src={logo}
                alt={brandTitle}
                width={120}
                height={32}
                decoding="async"
                loading="eager"
                className="h-full w-auto object-contain"
              />
            </div>
          ) : (
            <>
              <div className="text-xl md:text-2xl font-black tracking-tighter uppercase leading-none text-black">
                <span>{brandFirst}</span>
                {brandSecond && (
                  <span className="font-normal text-neutral-500">{brandSecond}</span>
                )}
              </div>
              <span className="hidden sm:block text-[8px] font-medium italic tracking-[0.3em] text-neutral-400 uppercase leading-none mt-1">
                {brandTagline}
              </span>
            </>
          )}
        </Link>

        {/* Desktop Navigation Links */}
        <Suspense fallback={<DesktopNavLinksFallback categories={categories} />}>
          <DesktopNavLinks categories={categories} />
        </Suspense>

        {/* Action Buttons */}
        <div className="flex items-center gap-1 md:gap-2">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            title="Search Products"
            aria-label="Search Products"
            onClick={() => setIsSearchOpen((prev) => !prev)}
            className="rounded-none"
          >
            {isSearchOpen ? <X className="h-5 w-5" /> : <Search className="h-5 w-5" />}
          </Button>

          {mounted && (
            <>
              {isAuthenticated ? (
                <>
                  <Link href="/account" className="hidden md:inline-flex">
                    <Button variant="ghost" size="icon" title="My Account" className="rounded-none">
                      <User className="h-5 w-5" />
                    </Button>
                  </Link>
                  <Button
                    variant="ghost"
                    size="icon"
                    title="Sign Out"
                    onClick={logout}
                    className="hidden md:flex text-neutral-500 hover:text-red-600 rounded-none"
                  >
                    <LogOut className="h-5 w-5" />
                  </Button>
                </>
              ) : (
                <Link href="/login" className="hidden md:block">
                  <Button variant="outline" size="sm" className="text-[10px]">
                    Sign In
                  </Button>
                </Link>
              )}

              {/* Cart Button (Desktop; mobile uses bottom navbar) */}
              <Button
                type="button"
                variant="default"
                size="icon"
                onClick={openDrawer}
                aria-label="Open Shopping Bag"
                data-cart-target="desktop"
                className="hidden md:inline-flex rounded-none relative"
              >
                <ShoppingCart className="h-5 w-5" />
                {totalItems > 0 && (
                  <span className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-none bg-amber-400 text-[10px] font-black text-black border-2 border-black shadow-sm">
                    {totalItems}
                  </span>
                )}
              </Button>
            </>
          )}

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            aria-label="Toggle Menu"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="md:hidden p-2 text-neutral-800 hover:text-black transition-colors"
          >
            {isMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Expandable Search Bar */}
      {isSearchOpen && (
        <div className="border-t border-black/15 bg-white">
          <form
            onSubmit={handleSearchSubmit}
            className="container mx-auto flex items-center gap-2 px-4 py-3"
          >
            <Search className="h-4 w-4 text-neutral-400 shrink-0" />
            <input
              type="search"
              autoFocus
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search jeans, twill, color, SKU..."
              className="flex-1 bg-transparent text-xs font-medium text-black placeholder:text-neutral-400 focus:outline-none"
            />
            <Button type="submit" size="sm" className="h-8 px-4 text-[10px] shadow-none">
              Search
            </Button>
          </form>
        </div>
      )}

      {/* Mobile Drawer */}
      {isMenuOpen && (
        <div className="md:hidden border-t border-black/15 bg-white p-6 space-y-4">
          <form onSubmit={handleSearchSubmit} className="flex items-center gap-2 border border-black/30 px-3 h-10">
            <Search className="h-4 w-4 text-neutral-400 shrink-0" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search products..."
              className="flex-1 bg-transparent text-xs text-black placeholder:text-neutral-400 focus:outline-none"
            />
          </form>

          <div className="flex flex-col space-y-2">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setIsMenuOpen(false)}
                className="text-xs font-semibold uppercase tracking-wider text-neutral-800 hover:text-black py-2 border-b border-neutral-100"
              >
                {link.label}
              </Link>
            ))}
            {isAuthenticated ? (
              <Link
                href="/account"
                onClick={() => setIsMenuOpen(false)}
                className="text-xs font-semibold uppercase tracking-wider text-neutral-800 hover:text-black py-2"
              >
                My Account
              </Link>
            ) : (
              <Link
                href="/login"
                onClick={() => setIsMenuOpen(false)}
                className="text-xs font-semibold uppercase tracking-wider text-neutral-800 hover:text-black py-2"
              >
                Sign In / Register
              </Link>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
