"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Star,
  Heart,
  Truck,
  ShieldCheck,
  Package,
  Mail,
  Facebook,
  Instagram,
  Twitter,
  Youtube,
  ArrowRight,
  ShoppingBag,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/auth/authContext";
import { useWishlist } from "@/contexts/wishlist/wishlistContext";
import { useCart } from "@/contexts/cart/cartContext";

import { getAllProducts } from "@/features/product/services/prod";
import { getAllCategories } from "@/features/category/services/category";
import { getImageUrl } from "@/lib/imageUrl";

/* =========================================================
   TYPES
========================================================= */

type Product = {
  id: number;
  title: string;
  description: string;
  price: number | string;
  imageUrl: string;
  stock: number;
  available: boolean;
  reviewCount: number;
  averageRating: number;
  category?: {
    id: number;
    name: string;
  };
};

type Category = {
  id: number;
  name: string;
  imageUrl?: string | null;
};

type HeroSlide = {
  id: number;
  label: string | null;
  title: string;
  subtitle: string | null;
  backgroundImageUrl: string | null;
  foregroundImageUrl: string | null;
  backgroundStyle: string;
  primaryButtonText: string;
  primaryButtonLink: string;
  secondaryButtonText: string;
  secondaryButtonLink: string;
  displayOrder: number;
  isActive: boolean;
};
/* =========================================================
   HERO
========================================================= */
/* =========================================================
   HERO
========================================================= */

const API_URL = process.env.NEXT_PUBLIC_API_URL;

const backgroundStyles: Record<string, string> = {
  emerald: "from-emerald-50 via-white to-teal-50",
  slate: "from-slate-50 via-white to-emerald-50",
  amber: "from-amber-50 via-white to-orange-50",
  rose: "from-rose-50 via-white to-pink-50",
  blue: "from-blue-50 via-white to-cyan-50",
  violet: "from-violet-50 via-white to-purple-50",
};

function resolveHeroImageUrl(imageUrl: string | null): string | null {
  if (!imageUrl) return null;

  // Cloudinary and other absolute URLs.
  if (/^https?:\/\//i.test(imageUrl)) {
    return imageUrl;
  }

  // Local images served by the backend.
  const backendBase = API_URL?.replace(/\/api\/?$/, "").replace(/\/$/, "");

  if (!backendBase) {
    return imageUrl;
  }

  return `${backendBase}${imageUrl.startsWith("/") ? "" : "/"}${imageUrl}`;
}

function HeroSlider() {
  const [slides, setSlides] = useState<HeroSlide[]>([]);
  const [current, setCurrent] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    const loadSlides = async () => {
      if (!API_URL) {
        console.error("NEXT_PUBLIC_API_URL is not configured.");
        setLoading(false);
        return;
      }

      const baseUrl = API_URL.replace(/\/$/, "");
      const endpoint = baseUrl.endsWith("/api")
        ? `${baseUrl}/hero-slides`
        : `${baseUrl}/api/hero-slides`;

      try {
        const response = await fetch(endpoint, {
          credentials: "include",
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error(`Failed to load hero slides: ${response.status}`);
        }

        const result = await response.json();

        // Supports the { success: true, data: [...] } API response.
        const slideData = Array.isArray(result)
          ? result
          : Array.isArray(result.data)
            ? result.data
            : [];

        if (!cancelled) {
          const activeSlides = slideData
            .filter((slide: HeroSlide) => slide.isActive !== false)
            .sort(
              (a: HeroSlide, b: HeroSlide) => a.displayOrder - b.displayOrder,
            );

          setSlides(activeSlides);
          setCurrent(0);
        }
      } catch (error) {
        console.error("Failed to load hero slides:", error);
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadSlides();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (slides.length <= 1) return;

    const timer = window.setInterval(() => {
      setCurrent((previous) => (previous + 1) % slides.length);
    }, 5000);

    return () => window.clearInterval(timer);
  }, [slides.length]);

  // Avoid displaying a broken or hardcoded slider while loading.
  if (loading || slides.length === 0) {
    return null;
  }

  const slide = slides[current];

  const backgroundClass =
    backgroundStyles[slide.backgroundStyle] ?? backgroundStyles.emerald;

  const backgroundImage = resolveHeroImageUrl(slide.backgroundImageUrl);
  const foregroundImage = resolveHeroImageUrl(slide.foregroundImageUrl);

  return (
    <section
      className={`relative isolate overflow-hidden bg-gradient-to-br ${backgroundClass}`}
      aria-label="Shoply featured promotions"
    >
      {/* Optional admin-managed background image */}
      {backgroundImage && (
        <div className="pointer-events-none absolute inset-0 -z-10">
          <Image
            src={backgroundImage}
            alt=""
            aria-hidden="true"
            fill
            priority
            sizes="100vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-white/75" />
        </div>
      )}

      {/* Decorative shapes */}
      <div className="pointer-events-none absolute -right-32 -top-32 -z-10 h-80 w-80 rounded-full bg-emerald-100/50" />

      <div className="pointer-events-none absolute -bottom-40 -left-20 -z-10 h-80 w-80 rounded-full bg-teal-100/40" />

      <div className="relative mx-auto flex min-h-[500px] max-w-7xl flex-col items-start px-5 py-12 sm:py-16 lg:min-h-[570px] lg:flex-row lg:items-center lg:px-8">
        {/* Text content */}
        <div className="relative z-10 w-full max-w-2xl">
          {slide.label && (
            <span className="mb-5 inline-flex items-center rounded-full bg-emerald-100 px-4 py-2 text-xs font-bold tracking-wider text-emerald-800">
              {slide.label}
            </span>
          )}

          <h1 className="max-w-xl text-4xl font-black leading-[1.08] tracking-tight text-slate-900 sm:text-5xl lg:text-6xl xl:text-7xl">
            {slide.title}
          </h1>

          {slide.subtitle && (
            <p className="mt-6 max-w-xl text-base leading-7 text-slate-600 sm:text-lg">
              {slide.subtitle}
            </p>
          )}

          {/* Admin-managed buttons */}
          <div className="mt-8 flex flex-wrap gap-3">
            {slide.primaryButtonText && slide.primaryButtonLink && (
              <Button
                asChild
                size="lg"
                className="rounded-xl bg-emerald-700 px-7 hover:bg-emerald-800"
              >
                <Link href={slide.primaryButtonLink}>
                  {slide.primaryButtonText}
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            )}

            {slide.secondaryButtonText && slide.secondaryButtonLink && (
              <Button
                asChild
                variant="outline"
                size="lg"
                className="rounded-xl border-slate-300 bg-white/80 px-7"
              >
                <Link href={slide.secondaryButtonLink}>
                  {slide.secondaryButtonText}
                </Link>
              </Button>
            )}
          </div>

          {/* Trust indicators */}
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-slate-500 sm:mt-10">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-emerald-700" />
              Secure shopping
            </div>

            <div className="flex items-center gap-2">
              <ShoppingBag className="h-4 w-4 text-emerald-700" />
              Local marketplace
            </div>
          </div>
        </div>

        {/* Foreground image: below the text on mobile, right side on desktop */}
        <div className="hidden relative z-0 mt-10 md:flex w-full justify-center lg:absolute lg:right-8 lg:top-1/2 lg:mt-0 lg:w-auto lg:-translate-y-1/2">
          <div className="flex h-48 w-48 items-center justify-center overflow-hidden rounded-[2rem] bg-white/70 shadow-xl shadow-emerald-900/10 backdrop-blur sm:h-56 sm:w-56 lg:h-72 lg:w-72 xl:h-80 xl:w-80">
            {foregroundImage ? (
              <Image
                key={foregroundImage}
                src={foregroundImage}
                alt={slide.title}
                fill
                priority
                sizes="(max-width: 768px) 0px, 320px"
                className="object-contain"
              />
            ) : (
              <span
                className="text-7xl sm:text-8xl lg:text-[130px]"
                aria-hidden="true"
              >
                👕
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Slide indicators */}
      {slides.length > 1 && (
        <div className="absolute bottom-5 left-1/2 z-20 flex -translate-x-1/2 gap-2 sm:bottom-7">
          {slides.map((item, index) => (
            <button
              key={item.id}
              type="button"
              aria-label={`Go to slide ${index + 1}`}
              aria-current={current === index ? "true" : undefined}
              onClick={() => setCurrent(index)}
              className={`h-2 rounded-full transition-all ${
                current === index
                  ? "w-8 bg-emerald-700"
                  : "w-2 bg-slate-300 hover:bg-slate-400"
              }`}
            />
          ))}
        </div>
      )}
    </section>
  );
}
/* =========================================================
   PROMO CARDS
========================================================= */

function PromoSection() {
  const promos = [
    {
      eyebrow: "DISCOVER",
      title: "New styles are waiting.",
      text: "Explore the latest products added by our sellers.",
      href: "/shop/products",
      className: "bg-emerald-700 text-white",
    },
    {
      eyebrow: "SHOP SMART",
      title: "Find what fits you.",
      text: "Browse products by category and discover something new.",
      href: "/categories",
      className: "bg-slate-900 text-white",
    },
    {
      eyebrow: "SELL ON SHOPLY",
      title: "Have something to sell?",
      text: "Join the marketplace and start showcasing your products.",
      href: "/dashboard/seller",
      className: "bg-white text-slate-900 border border-slate-200",
    },
  ];

  return (
    <section className="mx-auto max-w-7xl px-5 py-10 lg:px-8">
      <div className="grid gap-4 md:grid-cols-3">
        {promos.map((promo) => (
          <Link
            key={promo.title}
            href={promo.href}
            className={`group rounded-2xl p-6 transition hover:-translate-y-1 hover:shadow-lg ${promo.className}`}
          >
            <p className="text-[11px] font-bold tracking-[0.15em] opacity-60">
              {promo.eyebrow}
            </p>

            <h3 className="mt-2 text-xl font-bold">{promo.title}</h3>

            <p className="mt-2 text-sm leading-6 opacity-70">{promo.text}</p>

            <div className="mt-5 flex items-center gap-2 text-sm font-semibold">
              Explore
              <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

/* =========================================================
   CATEGORIES
========================================================= */

function Categories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadCategories = async () => {
      try {
        const data = await getAllCategories();
        setCategories(data);
      } catch (error) {
        console.error("Failed to load categories:", error);
      } finally {
        setLoading(false);
      }
    };

    loadCategories();
  }, []);

  return (
    <section className="mx-auto max-w-7xl px-5 py-8 lg:px-8">
      <div className="mb-6 flex items-end justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-emerald-700">
            Browse
          </p>

          <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
            Shop by category
          </h2>
        </div>

        <Link
          href="/categories"
          className="flex items-center gap-1 text-sm font-semibold text-emerald-700 hover:text-emerald-800"
        >
          View all
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
          {Array.from({ length: 8 }).map((_, index) => (
            <div
              key={index}
              className="h-28 animate-pulse rounded-2xl bg-slate-100"
            />
          ))}
        </div>
      ) : categories.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white py-12 text-center">
          <Package className="mx-auto h-8 w-8 text-slate-300" />

          <p className="mt-3 text-sm font-semibold text-slate-600">
            No categories available yet.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
          {categories.slice(0, 8).map((category) => (
            <Link
              key={category.id}
              href={`/categories/${category.name
                .toLowerCase()
                .replace(/[^a-z0-9]/g, "-")}`}
              className="group overflow-hidden rounded-2xl border border-slate-100 bg-white text-center shadow-sm transition hover:-translate-y-1 hover:border-emerald-100 hover:shadow-md"
            >
              <div className="relative h-28 w-full overflow-hidden bg-emerald-50">
                {category.imageUrl ? (
                  <Image
                    src={getImageUrl(category.imageUrl)}
                    alt={category.name}
                    fill
                    sizes="(max-width: 640px) 50vw, (max-width: 1024px) 25vw, 12vw"
                    className="object-cover transition duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-3xl">
                    🛍️
                  </div>
                )}
              </div>

              <div className="px-3 py-3">
                <p className="line-clamp-2 text-xs font-semibold text-slate-700">
                  {category.name}
                </p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}

/* =========================================================
   FEATURED PRODUCTS
========================================================= */

function FeaturedProducts() {
  const { user } = useAuth();
  const { toggleWishlist, isWishlisted } = useWishlist();
  const { addItem } = useCart();

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadProducts = async () => {
      try {
        const data = await getAllProducts();
        setProducts(data.slice(0, 8));
      } catch (error) {
        console.error("Failed to load products:", error);
      } finally {
        setLoading(false);
      }
    };

    loadProducts();
  }, []);

  const handleAddToCart = async (product: Product) => {
    if (!user) {
      window.location.href = `/auth/login?redirect=/`;
      return;
    }

    try {
      await addItem(product.id, 1);
    } catch (error) {
      console.error("Failed to add product to cart:", error);
    }
  };

  const handleWishlist = async (productId: number) => {
    try {
      await toggleWishlist(productId);
    } catch (error) {
      console.error("Failed to update wishlist:", error);
    }
  };

  return (
    <section className="mx-auto max-w-7xl px-5 py-10 lg:px-8">
      <div className="mb-6 flex items-end justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-emerald-700">
            Handpicked for you
          </p>

          <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
            Featured products
          </h2>
        </div>

        <Link
          href="/shop/products"
          className="flex items-center gap-1 text-sm font-semibold text-emerald-700 hover:text-emerald-800"
        >
          View all
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, index) => (
            <div key={index} className="overflow-hidden rounded-2xl bg-white">
              <div className="h-52 animate-pulse bg-slate-100" />

              <div className="space-y-3 p-4">
                <div className="h-4 animate-pulse rounded bg-slate-100" />
                <div className="h-5 w-24 animate-pulse rounded bg-slate-100" />
              </div>
            </div>
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white py-16 text-center">
          <Package className="mx-auto h-10 w-10 text-slate-300" />

          <p className="mt-3 font-semibold text-slate-700">
            No products available yet
          </p>

          <p className="mt-1 text-sm text-slate-400">
            Check back soon for new products.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {products.map((product) => (
            <div
              key={product.id}
              className="group overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
            >
              <Link
                href={`/shop/products/${product.id}`}
                className="relative block h-48 overflow-hidden bg-slate-100 sm:h-56"
              >
                {product.imageUrl ? (
                  <Image
                    src={getImageUrl(product.imageUrl)}
                    alt={product.title}
                    fill
                    sizes="(max-width: 768px) 0px, 320px"
                    className="object-cover transition duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-5xl">
                    👕
                  </div>
                )}

                <button
                  type="button"
                  aria-label={
                    isWishlisted(product.id)
                      ? "Remove from wishlist"
                      : "Add to wishlist"
                  }
                  onClick={(event) => {
                    event.preventDefault();
                    event.stopPropagation();
                    handleWishlist(product.id);
                  }}
                  className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/95 shadow-sm transition hover:scale-105"
                >
                  <Heart
                    className={
                      isWishlisted(product.id)
                        ? "h-4 w-4 fill-red-500 text-red-500"
                        : "h-4 w-4 text-slate-500"
                    }
                  />
                </button>

                {product.stock > 0 && product.stock <= 3 && (
                  <span className="absolute bottom-3 left-3 rounded-full bg-amber-100 px-2.5 py-1 text-[10px] font-bold text-amber-800">
                    Only {product.stock} left
                  </span>
                )}

                {!product.available && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/40">
                    <span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-slate-800">
                      Unavailable
                    </span>
                  </div>
                )}
              </Link>

              <div className="p-4">
                {product.category && (
                  <p className="mb-1 text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                    {product.category.name}
                  </p>
                )}

                <Link href={`/shop/products/${product.id}`}>
                  <h3 className="line-clamp-2 min-h-[40px] text-sm font-semibold leading-5 text-slate-800 hover:text-emerald-700">
                    {product.title}
                  </h3>
                </Link>

                <p className="mt-2 text-lg font-black text-slate-900">
                  ₵{Number(product.price).toLocaleString()}
                </p>

                <div className="mt-3 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1 text-xs text-slate-400">
                    <Star
                      className={`h-3.5 w-3.5 ${
                        product.reviewCount > 0
                          ? "fill-amber-400 text-amber-400"
                          : "text-slate-300"
                      }`}
                    />

                    {product.reviewCount > 0 ? (
                      <>
                        <span className="font-semibold text-slate-700">
                          {product.averageRating.toFixed(1)}
                        </span>

                        <span>
                          ({product.reviewCount}{" "}
                          {product.reviewCount === 1 ? "review" : "reviews"})
                        </span>
                      </>
                    ) : (
                      <span className="hidden xl:block">No reviews yet</span>
                    )}
                  </div>

                  <Button
                    size="sm"
                    disabled={!product.available || product.stock <= 0}
                    onClick={() => handleAddToCart(product)}
                    className="rounded-lg text-white bg-emerald-700 text-xs hover:bg-emerald-800"
                  >
                    {user ? "Add to cart" : "Sign in to add"}
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

/* =========================================================
   BENEFITS
========================================================= */

function Benefits() {
  const benefits = [
    {
      icon: Truck,
      title: "Reliable delivery",
      description: "Get your order delivered to your preferred location.",
    },
    {
      icon: ShieldCheck,
      title: "Secure shopping",
      description: "Your account and shopping experience are protected.",
    },
    {
      icon: Package,
      title: "Quality products",
      description: "Discover products from sellers across the marketplace.",
    },
  ];

  return (
    <section className="border-y border-slate-100 bg-white">
      <div className="mx-auto grid max-w-7xl grid-cols-1 divide-y divide-slate-100 px-5 py-8 sm:grid-cols-3 sm:divide-x sm:divide-y-0 lg:px-8">
        {benefits.map(({ icon: Icon, title, description }) => (
          <div
            key={title}
            className="flex items-center gap-4 px-4 py-5 first:pt-0 last:pb-0 sm:py-2"
          >
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50">
              <Icon className="h-5 w-5 text-emerald-700" />
            </div>

            <div>
              <h3 className="text-sm font-bold text-slate-800">{title}</h3>

              <p className="mt-1 text-xs leading-5 text-slate-400">
                {description}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

/* =========================================================
   REVIEWS
========================================================= */

function Reviews() {
  const reviews = [
    {
      name: "Adunni K.",
      text: "Amazing quality clothing. The fit was perfect and delivery was fast.",
    },
    {
      name: "Chidi O.",
      text: "Love the style and quality. The shopping experience was really smooth.",
    },
    {
      name: "Fatima A.",
      text: "Great products and affordable prices. I'll definitely shop again.",
    },
    {
      name: "Tunde B.",
      text: "The product exceeded my expectations. Very happy with my purchase.",
    },
  ];

  return (
    <section className="mx-auto max-w-7xl px-5 py-12 lg:px-8">
      <div className="mb-6">
        <p className="text-xs font-bold uppercase tracking-widest text-emerald-700">
          Customer feedback
        </p>

        <h2 className="mt-1 text-2xl font-bold text-slate-900">
          What shoppers are saying
        </h2>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {reviews.map((review) => (
          <div
            key={review.name}
            className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm"
          >
            <div className="flex gap-1">
              {Array.from({ length: 5 }).map((_, index) => (
                <Star
                  key={index}
                  className="h-3.5 w-3.5 fill-amber-400 text-amber-400"
                />
              ))}
            </div>

            <p className="mt-4 text-sm leading-6 text-slate-500">
              "{review.text}"
            </p>

            <div className="mt-5 flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-100 text-sm font-bold text-emerald-700">
                {review.name[0]}
              </div>

              <p className="text-sm font-semibold text-slate-800">
                {review.name}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

/* =========================================================
   NEWSLETTER
========================================================= */

function Newsletter() {
  const [email, setEmail] = useState("");

  return (
    <section className="mx-auto max-w-7xl px-5 pb-12 lg:px-8">
      <div className="overflow-hidden rounded-3xl bg-emerald-700 px-6 py-8 sm:px-10 lg:flex lg:items-center lg:justify-between">
        <div className="flex items-start gap-4">
          <div className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white/10 sm:flex">
            <Mail className="h-6 w-6 text-white" />
          </div>

          <div>
            <p className="text-xl font-bold text-white">Stay in the loop</p>

            <p className="mt-1 text-sm text-emerald-100">
              Get updates about new products and special offers.
            </p>
          </div>
        </div>

        <div className="mt-5 flex gap-2 lg:mt-0">
          <input
            type="email"
            placeholder="Your email address"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="min-w-0 flex-1 rounded-xl border-0 bg-white px-4 py-3 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:ring-2 focus:ring-white/50 sm:w-64"
          />

          <Button
            type="button"
            className="rounded-xl bg-slate-950 px-5 text-white hover:bg-slate-900"
          >
            Subscribe
          </Button>
        </div>
      </div>
    </section>
  );
}

/* =========================================================
   FOOTER
========================================================= */

function Footer() {
  return (
    <footer className="bg-slate-950 text-slate-400">
      <div className="mx-auto max-w-7xl px-5 py-12 lg:px-8">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <Link href="/" className="flex items-center gap-2">
              <Image
                src="/assets/logo.JPG"
                alt="Shoply"
                width={42}
                height={42}
                className="rounded-lg object-cover"
              />

              <span className="text-xl font-bold text-emerald-500">Shoply</span>
            </Link>

            <p className="mt-4 max-w-xs text-sm leading-6">
              Your marketplace for clothing, shoes, accessories and everyday
              style.
            </p>

            <div className="mt-5 flex gap-3">
              {[Facebook, Instagram, Twitter, Youtube].map((Icon, index) => (
                <button
                  key={index}
                  className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/5 transition hover:bg-emerald-700 hover:text-white"
                >
                  <Icon className="h-4 w-4" />
                </button>
              ))}
            </div>
          </div>

          <div>
            <h3 className="mb-4 text-sm font-bold text-white">Marketplace</h3>

            <div className="space-y-3 text-sm">
              <Link href="/shop/products" className="block hover:text-white">
                All Products
              </Link>

              <Link href="/categories" className="block hover:text-white">
                Categories
              </Link>

              <Link href="/cart" className="block hover:text-white">
                Cart
              </Link>

              <Link href="/orders" className="block hover:text-white">
                My Orders
              </Link>
            </div>
          </div>

          <div>
            <h3 className="mb-4 text-sm font-bold text-white">Customer Care</h3>

            <div className="space-y-3 text-sm">
              <Link href="/shipping" className="block hover:text-white">
                Shipping Information
              </Link>

              <Link href="/returns" className="block hover:text-white">
                Returns
              </Link>

              <Link href="/privacy" className="block hover:text-white">
                Privacy Policy
              </Link>

              <Link href="/terms" className="block hover:text-white">
                Terms & Conditions
              </Link>
            </div>
          </div>

          <div>
            <h3 className="mb-4 text-sm font-bold text-white">Contact</h3>

            <div className="space-y-3 text-sm">
              <p>📞 +233 531 467 213</p>
              <p>✉️ support@shoply.com</p>
              <p>📍 Accra, Ghana</p>
            </div>
          </div>
        </div>

        <div className="mt-10 border-t border-white/10 pt-6 text-center text-xs">
          © {new Date().getFullYear()} Shoply. All rights reserved.
        </div>
      </div>
    </footer>
  );
}

/* =========================================================
   PAGE
========================================================= */

export default function Home() {
  return (
    <main className="min-h-screen bg-slate-50">
      <HeroSlider />
      <PromoSection />
      <Categories />
      <FeaturedProducts />
      <Benefits />
      <Reviews />
      <Newsletter />
      <Footer />
    </main>
  );
}
