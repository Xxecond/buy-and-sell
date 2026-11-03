import api from "@/lib/api";
import type { HeroSlide } from "@/components/sections/HeroSlider";
import { AxiosError } from "axios";

export const getHeroSlides = async (): Promise<HeroSlide[]> => {
  try {
    console.log("========== HERO DEBUG START ==========");

    console.log("API BASE URL:", api.defaults.baseURL);
    console.log("REQUEST ENDPOINT:", "/api/hero-slides");
    console.log("FULL REQUEST URL:", `${api.defaults.baseURL}/api/hero-slides`);
    console.log("SERVER SIDE:", typeof window === "undefined");

    const response = await api.get<{ data: HeroSlide[] }>("/api/hero-slides");

    console.log("RESPONSE STATUS:", response.status);
    console.log("RESPONSE DATA:", response.data);

    const receivedSlides = response.data.data ?? [];

    console.log("TOTAL SLIDES:", receivedSlides.length);

    const activeSlides = receivedSlides
      .filter((slide) => slide.isActive)
      .sort((a, b) => a.displayOrder - b.displayOrder);

    console.log("ACTIVE SLIDES:", activeSlides.length);
    console.log("FINAL SLIDES:", activeSlides);

    console.log("========== HERO DEBUG SUCCESS ==========");

    return activeSlides;
  } catch (error: unknown) {
    console.error("========== HERO DEBUG FAILED ==========");

    console.error("ERROR:", error);

    if (error instanceof AxiosError) {
      console.error("ERROR MESSAGE:", error.message);
      console.error("ERROR CODE:", error.code);
      console.error("ERROR URL:", error.config?.url);
      console.error("ERROR BASE URL:", error.config?.baseURL);
      console.error("ERROR STATUS:", error.response?.status);
      console.error("ERROR RESPONSE:", error.response?.data);
    }

    console.error("========== END HERO DEBUG ==========");

    return [];
  }
};
