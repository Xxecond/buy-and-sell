"use client";
import Footer from "@/components/sections/Footer";
import HeroSlider from "@/components/sections/HeroSlider";
import Categories from "@/components/sections/Categories";
import FeaturedProducts from "@/components/sections/FeaturedProducts";
import Benefits from "@/components/sections/Benefits";
import Reviews from "@/components/sections/Reviews";
import Newsletter from "@/components/sections/NewsLetter";
import PromoSection from "@/components/sections/PromoSection";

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
