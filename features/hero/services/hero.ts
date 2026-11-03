import api from "@/lib/api";
import type { HeroSlide } from "@/components/sections/HeroSlider";
import { AxiosError } from "axios";

export const getHeroSlides = async (): Promise<HeroSlide[]> => {
  try {
    console.log("========== HERO DEBUG ==========");
    console.log("API BASE URL:", api.defaults.baseURL);
    console.log("HERO REQUEST URL:", `${api.defaults.baseURL}/api/hero-slides`);

    const response = await api.get<{ data: HeroSlide[] }>("/api/hero-slides");

    console.log("HERO RESPONSE STATUS:", response.status);
    console.log("HERO RESPONSE DATA:", response.data);

    const slides = (response.data.data ?? [])
      .filter((slide) => slide.isActive)
      .sort((a, b) => a.displayOrder - b.displayOrder);

    console.log("TOTAL SLIDES RECEIVED:", response.data.data?.length);
    console.log("ACTIVE SLIDES:", slides.length);
    console.log("FINAL HERO SLIDES:", slides);

    console.log("========== END HERO DEBUG ==========");

    return slides;
  } catch (error: unknown) {
    console.error("========== HERO ERROR ==========");

    console.error("ERROR:", error);

    if (error instanceof AxiosError) {
      console.error("ERROR MESSAGE:", error.message);
      console.error("ERROR URL:", error.config?.url);
      console.error("ERROR BASE URL:", error.config?.baseURL);
      console.error("ERROR STATUS:", error.response?.status);
      console.error("ERROR RESPONSE:", error.response?.data);
    }

    console.error("========== END HERO ERROR ==========");

    return [];
  }
};
