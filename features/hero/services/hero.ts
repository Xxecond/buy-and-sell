import api from "@/lib/api";
import type { HeroSlide } from "@/components/sections/HeroSlider";
import { AxiosError } from "axios";

export const getHeroSlides = async (): Promise<HeroSlide[]> => {
  try {
    const response = await api.get<{ data: HeroSlide[] }>("/api/hero-slides");

    return (response.data.data ?? [])
      .filter((slide) => slide.isActive)
      .sort((a, b) => a.displayOrder - b.displayOrder);
  } catch (error: unknown) {
    console.error("Failed to load hero slides:", error);

    if (error instanceof AxiosError) {
      console.error("Hero API response:", error.response?.data);
      console.error("Hero API status:", error.response?.status);
    }

    return [];
  }
};
