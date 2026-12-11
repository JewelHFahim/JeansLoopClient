'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import useEmblaCarousel from 'embla-carousel-react';
import Autoplay from 'embla-carousel-autoplay';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import type { Slider } from '@/lib/api-types';

const defaultSlides: Slider[] = [
  {
    _id: 'default-1',
    title: 'Elevate Your Everyday',
    subtitle: 'Premium menswear crafted with precision. Discover modern silhouettes, superior selvedge denim, and effortless style.',
    image: 'https://images.unsplash.com/photo-1542272604-787c3835535d?q=80&w=1920&auto=format&fit=crop',
    primaryCta: { text: 'Browse Denim', href: '/shop?category=jeans' },
    secondaryCta: { text: 'All Collections', href: '/shop' },
    order: 1,
    isActive: true,
  },
  {
    _id: 'default-2',
    title: 'Precision Tailoring',
    subtitle: 'Sharp silhouettes and refined fabrics engineered for discerning professionals who demand unmatched comfort and elegance.',
    image: 'https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?q=80&w=1920&auto=format&fit=crop',
    primaryCta: { text: 'Explore Trousers', href: '/shop?category=trouser' },
    secondaryCta: { text: 'View Catalog', href: '/shop' },
    order: 2,
    isActive: true,
  },
];

interface HeroSliderProps {
  initialSliders?: Slider[];
}

const AUTOPLAY_DELAY = 5500;

export function HeroSlider({ initialSliders = [] }: HeroSliderProps) {
  const slides = initialSliders.length > 0 ? initialSliders : defaultSlides;
  const hasMultipleSlides = slides.length > 1;

  const plugins = useMemo(
    () => (hasMultipleSlides ? [Autoplay({ delay: AUTOPLAY_DELAY, stopOnInteraction: false })] : []),
    [hasMultipleSlides]
  );

  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: hasMultipleSlides, duration: 25 }, plugins);
  const [selectedIndex, setSelectedIndex] = useState(0);

  const onSelect = useCallback(() => {
    if (!emblaApi) return;
    setSelectedIndex(emblaApi.selectedScrollSnap());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    emblaApi.on('select', onSelect);
    emblaApi.on('reInit', onSelect);
    onSelect();
  }, [emblaApi, onSelect]);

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

  return (
    <section aria-label="Featured Hero Slider" className="relative w-full bg-neutral-950 text-white overflow-hidden">
      {/* Embla Viewport */}
      <div className="overflow-hidden" ref={emblaRef}>
        <div className="flex">
          {slides.map((slide, index) => {
            const isActive = selectedIndex === index;
            return (
              <div
                key={slide._id || index}
                className="relative min-w-full flex-[0_0_100%] h-[400px] sm:h-[450px] md:h-[480px] lg:h-[500px]"
              >
                {/* Background image with subtle ken-burns zoom when active */}
                <div className="absolute inset-0 overflow-hidden">
                  <Image
                    src={slide.image}
                    alt={slide.title}
                    fill
                    priority={index === 0}
                    fetchPriority={index === 0 ? 'high' : undefined}
                    className={`object-cover transition-transform duration-1000 ease-out ${
                      isActive ? 'md:scale-105' : 'scale-100'
                    }`}
                    sizes="100vw"
                  />
                </div>

                {/* Modern Directional Lighting Gradient (Soft, photographic, readable without muddying the image) */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-black/10 md:bg-gradient-to-r md:from-black/85 md:via-black/45 md:to-transparent" />

                {/* Content Container */}
                <div className="relative container mx-auto h-full px-5 sm:px-8 md:px-12 flex flex-col justify-center">
                  <div className="max-w-xl lg:max-w-2xl pt-4">
                    {/* Minimalist Kicker / Tag */}
                    <div className="inline-flex items-center gap-2 mb-3">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                      <span className="font-sans text-[10px] md:text-xs font-light uppercase tracking-[0.3em] text-white/75 antialiased">
                        New Season Drop
                      </span>
                    </div>

                    {/* Headline - Modern minimalist geometric sans-serif with light weight and wide tracking */}
                    <h1 className="font-sans text-3xl sm:text-4xl md:text-5xl lg:text-[54px] font-light uppercase tracking-[0.08em] text-white leading-[1.15] mb-3 md:mb-4 antialiased">
                      {slide.title}
                    </h1>

                    {/* Subtitle */}
                    {slide.subtitle && (
                      <p className="font-sans text-xs sm:text-sm md:text-[15px] text-white/80 font-light tracking-[0.02em] leading-relaxed mb-6 md:mb-8 line-clamp-2 sm:line-clamp-3 max-w-lg antialiased">
                        {slide.subtitle}
                      </p>
                    )}

                    {/* Action Buttons */}
                    <div className="flex flex-wrap items-center gap-3">
                      {slide.primaryCta && (
                        <Link
                          href={slide.primaryCta.href}
                          className="group inline-flex items-center justify-center gap-2 h-10 md:h-11 px-6 rounded-full bg-white text-neutral-900 hover:bg-neutral-100 font-sans text-xs font-medium tracking-[0.15em] uppercase transition-all duration-200 shadow-sm hover:shadow-md active:scale-95"
                        >
                          <span>{slide.primaryCta.text}</span>
                          <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                        </Link>
                      )}
                      {slide.secondaryCta && (
                        <Link
                          href={slide.secondaryCta.href}
                          className="inline-flex items-center justify-center h-10 md:h-11 px-6 rounded-full border border-white/30 hover:border-white text-white bg-black/25 hover:bg-white/10 font-sans text-xs font-medium tracking-[0.15em] uppercase transition-all duration-200 active:scale-95"
                        >
                          {slide.secondaryCta.text}
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Modern Floating Bottom Controls Bar */}
      {hasMultipleSlides && (
      <div className="absolute bottom-4 sm:bottom-6 left-0 right-0 z-20 pointer-events-none">
        <div className="container mx-auto px-5 sm:px-8 md:px-12 flex items-center justify-between">
          {/* Slide Progress / Counter */}
          <div className="pointer-events-auto flex items-center gap-4 bg-black/60 border border-white/10 px-4 py-2 rounded-full">
            {/* Numerical Fraction Counter (e.g., 01 / 02) */}
            <div className="flex items-center text-[11px] font-mono tracking-widest text-white/70">
              <span className="font-semibold text-white">
                {String(selectedIndex + 1).padStart(2, '0')}
              </span>
              <span className="mx-1.5 opacity-40">/</span>
              <span>{String(slides.length).padStart(2, '0')}</span>
            </div>

            {/* Segmented Indicator Bars */}
            <div className="flex items-center gap-1.5">
              {slides.map((_, i) => (
                <button
                  key={i}
                  onClick={() => scrollTo(i)}
                  aria-label={`Go to slide ${i + 1}`}
                  className={`h-1 rounded-full transition-all duration-300 ${
                    selectedIndex === i
                      ? 'w-6 md:w-8 bg-white'
                      : 'w-2 bg-white/30 hover:bg-white/60'
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Minimalist Prev/Next Arrows */}
          <div className="pointer-events-auto flex items-center gap-2">
            <button
              onClick={scrollPrev}
              aria-label="Previous slide"
              className="h-8 w-8 md:h-9 md:w-9 rounded-full border border-white/20 bg-black/60 text-white/80 hover:text-white hover:bg-white/20 hover:border-white/50 active:scale-90 transition-all flex items-center justify-center"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              onClick={scrollNext}
              aria-label="Next slide"
              className="h-8 w-8 md:h-9 md:w-9 rounded-full border border-white/20 bg-black/60 text-white/80 hover:text-white hover:bg-white/20 hover:border-white/50 active:scale-90 transition-all flex items-center justify-center"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
      )}
    </section>
  );
}
