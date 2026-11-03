import api from "@/lib/api";
import type { HeroSlide } from "@/components/sections/HeroSlider";

export async function getHeroSlides(): Promise<HeroSlide[]> {
  console.log("========== HERO SLIDES DEBUG ==========");

  try {
    console.log("API Base URL:", api.defaults.baseURL);
    console.log("Request URL:", "/api/hero-slides");

    const response = await api.get("/api/hero-slides", {
      headers: {
        "Cache-Control": "no-cache",
      },
    });

    console.log("Response status:", response.status);
    console.log("Response data:", response.data);

    const allSlides = (response.data?.data ?? []) as HeroSlide[];

    console.log("Total slides:", allSlides.length);

    allSlides.forEach((slide) => {
      console.log(`Slide ${slide.id}:`, {
        isActive: slide.isActive,
        backgroundImageUrl: slide.backgroundImageUrl,
        foregroundImageUrl: slide.foregroundImageUrl,
        displayOrder: slide.displayOrder,
      });
    });

    const activeSlides = allSlides
      .filter((slide) => slide.isActive)
      .sort((a, b) => a.displayOrder - b.displayOrder);

    console.log("Active slides:", activeSlides.length);
    console.log("Final slides:", activeSlides);

    console.log("========== END HERO SLIDES DEBUG ==========");

    return activeSlides;
  } catch (error: any) {
    console.error("========== HERO SLIDES ERROR ==========");

    console.error("Message:", error.message);
    console.error("Request URL:", error.config?.baseURL, error.config?.url);
    console.error("Response status:", error.response?.status);
    console.error("Response data:", error.response?.data);

    console.error("========== END HERO ERROR ==========");

    return [];
  }
}
