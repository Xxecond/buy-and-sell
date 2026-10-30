import type { HeroSlide } from "@/components/sections/HeroSlider";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "";

function getHeroSlidesEndpoint() {
  const baseUrl = API_URL.replace(/\/$/, "");

  return baseUrl.endsWith("/api")
    ? `${baseUrl}/hero-slides`
    : `${baseUrl}/api/hero-slides`;
}

export async function getHeroSlides(): Promise<HeroSlide[]> {
  try {
    const response = await fetch(getHeroSlidesEndpoint(), {
      cache: "no-store",
    });

    if (!response.ok) {
      console.error(
        `Failed to load hero slides: ${response.status}`,
      );
      return [];
    }

    const result = await response.json();

    return ((result.data ?? []) as HeroSlide[])
      .filter((slide) => slide.isActive)
      .sort((a, b) => a.displayOrder - b.displayOrder);
  } catch (error) {
    console.error("Failed to load hero slides:", error);
    return [];
  }
}