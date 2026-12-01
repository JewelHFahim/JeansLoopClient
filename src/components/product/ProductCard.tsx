import Link from 'next/link';
import Image from 'next/image';
import { Card, CardContent } from '@/components/ui/card';
import { cn, formatPrice } from '@/lib/utils';
import type { Product } from '@/lib/api-types';

interface ProductCardProps {
  product: Product;
  compact?: boolean;
}

export function ProductCard({ product, compact = false }: ProductCardProps) {
  const hasDiscount = Boolean(
    product.discountedPrice &&
      product.discountedPrice > 0 &&
      product.discountedPrice < product.price
  );
  const displayPrice = hasDiscount ? product.discountedPrice! : product.price;
  const originalPrice = hasDiscount
    ? product.price
    : product.comparePrice && product.comparePrice > product.price
    ? product.comparePrice
    : null;

  let badgeText = '';
  if (product.discountPercentage && product.discountPercentage > 0) {
    badgeText = `-${product.discountPercentage}%`;
  } else if (product.discountAmount && product.discountAmount > 0) {
    badgeText = `-৳${product.discountAmount}`;
  }

  const variants = product.variants || [];
  const inStockSizes = Array.from(
    new Set(
      variants
        .filter((v) => v.stock > 0 && v.size?.trim())
        .map((v) => v.size.trim())
    )
  );
  const isOutOfStock = variants.length > 0 && inStockSizes.length === 0;
  const maxVisibleSizes = compact ? 2 : 3;
  const visibleSizes = inStockSizes.slice(0, maxVisibleSizes);
  const remainingSizeCount = inStockSizes.length - visibleSizes.length;
  const fallbackColor = product.color?.trim() || variants[0]?.color?.trim() || '';

  const primaryImage = product.images?.[0] || '/images/placeholder.jpg';

  return (
    <Link
      href={`/product/${product.slug}`}
      aria-label={product.name}
      title={product.name}
      className="group h-full block"
    >
      <Card
        className={cn(
          'h-full flex flex-col justify-between overflow-hidden transition-all border-2 border-black bg-white hover:shadow-none',
          compact
            ? 'duration-200 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:translate-x-0.5 hover:translate-y-0.5'
            : 'duration-300 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] hover:translate-x-1 hover:translate-y-1'
        )}
      >
        <div
          className={cn(
            'relative w-full overflow-hidden bg-neutral-100 border-b border-black/15',
            compact ? 'aspect-[4/5]' : 'aspect-[3/4]'
          )}
        >
          {product.images?.length > 0 ? (
            <Image
              src={primaryImage}
              alt={product.name}
              fill
              sizes={
                compact
                  ? '(max-width: 640px) 50vw, (max-width: 1024px) 25vw, 16vw'
                  : '(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw'
              }
              loading="lazy"
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div
              className={cn(
                'flex h-full w-full items-center justify-center font-bold text-neutral-400 uppercase',
                compact ? 'text-[10px]' : 'text-xs'
              )}
            >
              No Image
            </div>
          )}

          {/* Discount Badge */}
          {hasDiscount && badgeText && (
            <div className="absolute top-0 left-0 z-10">
              <span
                className={cn(
                  'bg-amber-400 text-black text-[9px] font-black uppercase block border-b-2 border-r-2 border-black',
                  compact ? 'px-2 py-0.5 tracking-wider' : 'px-3 py-1 tracking-widest'
                )}
              >
                {badgeText}
              </span>
            </div>
          )}

          {/* Hover Overlay */}
          {!compact && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/20 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
              <span className="bg-white border-2 border-black px-4 py-2 text-[10px] font-black uppercase tracking-widest text-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                View Product
              </span>
            </div>
          )}
        </div>

        <CardContent
          className={cn(
            'bg-white flex items-center justify-between gap-x-2 gap-y-1 flex-wrap mt-auto',
            compact ? 'p-2 sm:p-2.5' : 'p-2.5 sm:p-3'
          )}
        >
          <div className="flex items-baseline gap-1.5 flex-wrap">
            <span
              className={cn(
                'font-black leading-none',
                compact ? 'text-xs sm:text-sm' : 'text-sm',
                hasDiscount ? 'text-amber-600' : 'text-black'
              )}
            >
              {formatPrice(displayPrice)}
            </span>
            {originalPrice && (
              <span
                className={cn(
                  'text-neutral-400 line-through font-bold leading-none',
                  compact ? 'text-[10px]' : 'text-xs'
                )}
              >
                {formatPrice(originalPrice)}
              </span>
            )}
          </div>

          {isOutOfStock ? (
            <span className="bg-neutral-900 text-white text-[9px] font-black uppercase tracking-wider px-1.5 py-0.5 leading-none">
              Sold Out
            </span>
          ) : visibleSizes.length > 0 ? (
            <div className="flex items-center gap-1 flex-wrap">
              {visibleSizes.map((size) => (
                <span
                  key={size}
                  className="text-[9px] font-black uppercase px-1.5 py-0.5 border border-black/25 bg-neutral-50 text-neutral-800 leading-none"
                >
                  {size}
                </span>
              ))}
              {remainingSizeCount > 0 && (
                <span className="text-[9px] font-black text-neutral-500 leading-none">
                  +{remainingSizeCount}
                </span>
              )}
            </div>
          ) : fallbackColor ? (
            <span className="text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 border border-black/20 bg-neutral-50 text-neutral-700 leading-none truncate max-w-[80px]">
              {fallbackColor}
            </span>
          ) : null}
        </CardContent>
      </Card>
    </Link>
  );
}
