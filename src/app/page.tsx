import { HeroSlider } from '@/components/home/HeroSlider';
import { CategoryBar } from '@/components/home/CategoryBar';
import { DiscountSection } from '@/components/home/DiscountSection';
import { CategorySection } from '@/components/home/CategorySection';
import type { Category, Product, Slider } from '@/lib/api-types';
import { getSiteCategories, getSiteSettings } from '@/lib/settings';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1';

/** Strip heavy detail-only fields (description, sizeChart, highlights, extra images) before serializing cards */
function toCardProduct(p: Product): Product {
  return {
    _id: p._id,
    name: p.name,
    slug: p.slug,
    color: p.color,
    description: '',
    highlights: [],
    price: p.price,
    comparePrice: p.comparePrice,
    discountAmount: p.discountAmount,
    discountPercentage: p.discountPercentage,
    discountedPrice: p.discountedPrice,
    category: p.category,
    images: p.images?.slice(0, 1) || [],
    variants: (p.variants || []).map((v) => ({
      sku: v.sku,
      size: v.size,
      color: v.color,
      price: v.price,
      stock: v.stock,
    })),
    sizeChart: [],
    isDraft: p.isDraft,
    createdAt: p.createdAt,
    updatedAt: p.updatedAt,
  };
}

async function getHomeData(categories: Category[]) {
  try {
    const [slidersRes, discountRes, productsRes] = await Promise.all([
      fetch(`${API_URL}/sliders/active`, { next: { revalidate: 60 } }),
      fetch(`${API_URL}/products?hasDiscount=true&limit=20`, { next: { revalidate: 60 } }),
      fetch(`${API_URL}/products?limit=100`, { next: { revalidate: 60 } }),
    ]);

    const sliders = slidersRes.ok ? (await slidersRes.json()).data : [];
    const rawDiscountProducts: Product[] = discountRes.ok ? (await discountRes.json()).data : [];
    const rawAllProducts: Product[] = productsRes.ok ? (await productsRes.json()).data : [];

    const allProducts = Array.isArray(rawAllProducts) ? rawAllProducts.map(toCardProduct) : [];

    // Ensure we gather at least 5 discount items if available across the catalog
    const discountProducts: Product[] = Array.isArray(rawDiscountProducts)
      ? rawDiscountProducts.map(toCardProduct)
      : [];
    if (discountProducts.length < 5 && allProducts.length > 0) {
      const extraDiscounted = allProducts.filter((p) => {
        const hasDiscountPrice = Boolean(p.discountedPrice && p.discountedPrice > 0 && p.discountedPrice < p.price);
        const hasDiscountPct = Boolean((p.discountPercentage && p.discountPercentage > 0) || (p.discountAmount && p.discountAmount > 0));
        const hasComparePrice = Boolean(p.comparePrice && p.comparePrice > p.price);
        return hasDiscountPrice || hasDiscountPct || hasComparePrice;
      });
      for (const p of extraDiscounted) {
        if (!discountProducts.some((d) => d._id === p._id)) {
          discountProducts.push(p);
        }
      }
    }

    return {
      categories,
      sliders: (sliders || []) as Slider[],
      discountProducts,
      allProducts,
    };
  } catch (err) {
    console.error('Failed to pre-fetch homepage data:', err);
    return {
      categories,
      sliders: [],
      discountProducts: [],
      allProducts: [],
    };
  }
}

export default async function HomePage() {
  const [settings, categories] = await Promise.all([
    getSiteSettings(),
    getSiteCategories(),
  ]);
  const { sliders, discountProducts, allProducts } = await getHomeData(categories);
  const siteName = settings.title || 'Fire Cutter';

  return (
    <div className="pb-16 bg-white">
      {/* 1. Hero Slider */}
      <HeroSlider initialSliders={sliders} />

      {/* 2. Quick Category Bar */}
      <CategoryBar categories={categories} />

      {/* 3. Special Discounts Offers Section */}
      {discountProducts.length > 0 && <DiscountSection products={discountProducts} />}

      {/* 4. Categorized Collections (All categories rendered in the 33% / 67% showcase layout) */}
      <div className="space-y-6">
        {categories.map((category, index) => {
          const catNameLower = (category.name || '').toLowerCase().trim();
          const catSlugLower = (category.slug || '').toLowerCase().trim();
          const catNameClean = catNameLower.replace(/[\s-_]+/g, '');
          const catSlugClean = catSlugLower.replace(/[\s-_]+/g, '');

          // Strictly filter products belonging to this category
          const categoryProducts = allProducts.filter((p) => {
            const pCatLower = (p.category || '').toLowerCase().trim();
            const pCatClean = pCatLower.replace(/[\s-_]+/g, '');
            return (
              pCatLower === catNameLower ||
              pCatLower === catSlugLower ||
              (pCatClean.length > 0 && (pCatClean === catNameClean || pCatClean === catSlugClean))
            );
          });

          // Only display category section if it has products
          if (categoryProducts.length === 0) return null;

          return (
            <CategorySection
              key={category._id}
              category={category}
              products={categoryProducts}
              index={index}
              siteName={siteName}
            />
          );
        })}
      </div>
    </div>
  );
}
