import {
  QueryClient,
  dehydrate,
  HydrationBoundary,
} from "@tanstack/react-query";

import Footer from "@/components/sections/Footer";
import HeroSlider from "@/components/sections/HeroSlider";
import Categories from "@/components/sections/Categories";
import FeaturedProducts from "@/components/sections/FeaturedProducts";
import Benefits from "@/components/sections/Benefits";
import Reviews from "@/components/sections/Reviews";
import Newsletter from "@/components/sections/NewsLetter";
import PromoSection from "@/components/sections/PromoSection";

import { queryKeys } from "@/lib/react-query/queryKeys";

import { heroSlideService } from "@/features/hero/services/hero";
import { getMainCategories } from "@/features/category/services/category";
import { getFeaturedProducts } from "@/features/product/services/prod";

export const revalidate = 60;

export default async function Home() {
  const queryClient = new QueryClient();

  await Promise.all([
    queryClient.prefetchQuery({
      queryKey: queryKeys.heroSlides.all,
      queryFn: heroSlideService.getAll,
      staleTime: 5 * 60 * 1000,
      retry: false,
    }),

    queryClient.prefetchQuery({
      queryKey: ["categories", "main", 4],
      queryFn: () => getMainCategories(4),
      staleTime: 10 * 60 * 1000,
      retry: false,
    }),

    queryClient.prefetchQuery({
      queryKey: [...queryKeys.products.all({}), "featured", 8],
      queryFn: () => getFeaturedProducts(8),
      staleTime: 5 * 60 * 1000,
      retry: false,
    }),
  ]);

  const dehydratedState = dehydrate(queryClient);

  return (
    <HydrationBoundary state={dehydratedState}>
      <main className="min-h-screen bg-slate-50">
        <HeroSlider />
        <PromoSection />
        <Categories />
        <FeaturedProducts />
        <Benefits />
        <Newsletter />
        <Footer />
      </main>
    </HydrationBoundary>
  );
}
