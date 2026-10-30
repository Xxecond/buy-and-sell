import Footer from "@/components/sections/Footer";
import HeroSlider from "@/components/sections/HeroSlider";
import Categories from "@/components/sections/Categories";
import FeaturedProducts from "@/components/sections/FeaturedProducts";
import Benefits from "@/components/sections/Benefits";
import Reviews from "@/components/sections/Reviews";
import Newsletter from "@/components/sections/NewsLetter";
import PromoSection from "@/components/sections/PromoSection";

import { getHeroSlides } from "@/features/hero/services/hero";

export const dynamic = "force-dynamic";

export default async function Home() {
  const slides = await getHeroSlides();

  return (
    <main className="min-h-screen bg-slate-50">
      <HeroSlider slides={slides} />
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
