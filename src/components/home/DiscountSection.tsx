'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import useEmblaCarousel from 'embla-carousel-react';
import { ArrowRight, ChevronLeft, ChevronRight, Flame, Sparkles } from 'lucide-react';
import { ProductCard } from '@/components/product/ProductCard';
import type { Product } from '@/lib/api-types';

interface DiscountSectionProps {
  products: Product[];
}

export function DiscountSection({ products = [] }: DiscountSectionProps) {
  const [emblaRef, emblaApi] = useEmblaCarousel({
    align: 'start',
    containScroll: 'trimSnaps',
    dragFree: false,
  });

  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [scrollSnaps, setScrollSnaps] = useState<number[]>([]);

  const isCarousel = products.length > 5;

  const onSelect = useCallback(() => {
    if (!emblaApi) return;
    setSelectedIndex(emblaApi.selectedScrollSnap());
    setCanScrollPrev(emblaApi.canScrollPrev());
    setCanScrollNext(emblaApi.canScrollNext());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi || !isCarousel) return;
    setScrollSnaps(emblaApi.scrollSnapList());
    emblaApi.on('select', onSelect);
    emblaApi.on('reInit', onSelect);
    onSelect();
  }, [emblaApi, onSelect, isCarousel]);

  const scrollPrev = useCallback(() => {
    if (emblaApi) emblaApi.scrollPrev();
  }, [emblaApi]);

  const scrollNext = useCallback(() => {
    if (emblaApi) emblaApi.scrollNext();
  }, [emblaApi]);

  const scrollTo = useCallback(
    (index: number) => {
      if (emblaApi) emblaApi.scrollTo(index);
    },
    [emblaApi]
  );

  if (!products || products.length === 0) return null;

  return (
    <section className="relative bg-gradient-to-b from-amber-50/50 via-orange-50/15 to-white pt-6 pb-12 sm:pt-8 sm:pb-14 border-y border-neutral-200/80 mb-10 overflow-hidden">
      {/* Decorative subtle ambient glow */}
      <div className="hidden md:block absolute top-0 right-1/4 w-96 h-96 bg-amber-200/20 rounded-full blur-3xl pointer-events-none" />

      <div className="container mx-auto px-4 relative z-10">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between pb-4 mb-6 border-b border-neutral-200/90 gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 bg-amber-400 text-black text-[10px] font-black uppercase tracking-widest px-3 py-1 mb-2 rounded-full shadow-sm">
              <Flame className="w-3.5 h-3.5 fill-black" />
              <span>Limited Time Offers</span>
            </div>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold uppercase tracking-tight text-neutral-900 leading-none">
              Special Discounts
            </h2>
          </div>

          <div className="flex items-center gap-3 self-start md:self-end">
            {/* If more than 5 cards: Sleek Carousel Navigation Arrows */}
            {isCarousel && (
              <div className="flex items-center gap-1.5 mr-2">
                <button
                  onClick={scrollPrev}
                  disabled={!canScrollPrev}
                  aria-label="Previous discounted products"
                  className="w-9 h-9 rounded-full border border-neutral-300/80 bg-white shadow-sm flex items-center justify-center text-neutral-700 hover:text-black hover:bg-neutral-100 hover:border-neutral-400 disabled:opacity-30 disabled:pointer-events-none active:scale-95 transition-all"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={scrollNext}
                  disabled={!canScrollNext}
                  aria-label="Next discounted products"
                  className="w-9 h-9 rounded-full border border-neutral-300/80 bg-white shadow-sm flex items-center justify-center text-neutral-700 hover:text-black hover:bg-neutral-100 hover:border-neutral-400 disabled:opacity-30 disabled:pointer-events-none active:scale-95 transition-all"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* View All Button */}
            <Link
              href="/shop?discount=true"
              className="inline-flex items-center gap-2 h-9 px-4 rounded-full border border-neutral-300 bg-white hover:bg-black hover:text-white hover:border-black text-neutral-900 text-xs font-bold uppercase tracking-wider transition-all duration-200 shadow-sm active:scale-95 group"
            >
              <span>View All Deals</span>
              <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1" />
            </Link>
          </div>
        </div>

        {/* Display Cards: Carousel if > 5 cards, 5-col Grid if <= 5 cards */}
        {isCarousel ? (
          <div className="relative">
            {/* Embla Viewport */}
            <div className="overflow-hidden -mx-2 px-2 py-2" ref={emblaRef}>
              <div className="flex -ml-3 sm:-ml-4">
                {products.map((product) => (
                  <div
                    key={product._id}
                    className="min-w-0 flex-[0_0_50%] sm:flex-[0_0_33.333%] md:flex-[0_0_25%] lg:flex-[0_0_20%] pl-3 sm:pl-4"
                  >
                    <ProductCard product={product} />
                  </div>
                ))}
              </div>
            </div>

            {/* Bottom Progress / Pagination Dots */}
            {scrollSnaps.length > 1 && (
              <div className="flex flex-wrap items-center justify-center gap-1.5 mt-6">
                {scrollSnaps.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => scrollTo(index)}
                    aria-label={`Go to slide group ${index + 1}`}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      selectedIndex === index
                        ? 'w-6 bg-neutral-900'
                        : 'w-2 bg-neutral-300 hover:bg-neutral-400'
                    }`}
                  />
                ))}
              </div>
            )}
          </div>
        ) : (
          /* Exactly 5 (or fewer) cards: Balanced 5-Column Grid */
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3.5 sm:gap-4 md:gap-5 py-2">
            {products.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
