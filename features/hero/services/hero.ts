import api from "@/lib/api";

export type ContentSpacing = "compact" | "normal" | "relaxed" | "spacious";

export type HeroSlide = {
  id: number;
  backgroundImageUrl: string | null;
  foregroundImageUrl: string | null;
  heading: string | null;
  description: string | null;
  buttonText: string | null;
  buttonLink: string | null;
  textPosition: "left" | "center" | "right";
  verticalPosition: "top" | "center" | "bottom";
  textAlignment: "left" | "center" | "right";
  textColor: string;
  headingSize: "small" | "medium" | "large" | "extra-large";
  contentSpacing: ContentSpacing;
  isActive: boolean;
  displayOrder: number;
};

export type HeroSlidePayload = {
  backgroundImage?: File;
  foregroundImage?: File;
  heading: string;
  description: string;
  buttonText: string;
  buttonLink: string;
  textPosition: string;
  verticalPosition: string;
  textAlignment: string;
  textColor: string;
  headingSize: string;
  contentSpacing: string;
};

const ENDPOINT = "/api/hero-slides";

function createFormData(payload: HeroSlidePayload) {
  const formData = new FormData();

  Object.entries(payload).forEach(([key, value]) => {
    if (value !== undefined) {
      formData.append(key, value);
    }
  });

  return formData;
}

export const heroSlideService = {
  // Public slides
  async getAll(): Promise<HeroSlide[]> {
    const { data } = await api.get(ENDPOINT, {
      headers: { "Cache-Control": "no-cache" },
    });

    return (data?.data ?? [])
      .filter((slide: HeroSlide) => slide.isActive)
      .sort((a: HeroSlide, b: HeroSlide) => a.displayOrder - b.displayOrder);
  },

  // All slides for admin
  async getAdminSlides(): Promise<HeroSlide[]> {
    const { data } = await api.get(`${ENDPOINT}/admin`);
    return data?.data ?? [];
  },

  async create(payload: HeroSlidePayload) {
    const { data } = await api.post(
      `${ENDPOINT}/admin`,
      createFormData(payload),
    );

    return data;
  },

  async update(id: number, payload: HeroSlidePayload) {
    const { data } = await api.patch(
      `${ENDPOINT}/admin/${id}`,
      createFormData(payload),
    );

    return data;
  },

  async delete(id: number) {
    const { data } = await api.delete(`${ENDPOINT}/admin/${id}`);
    return data;
  },
};

// Keep this export if your homepage currently imports getHeroSlides.
export const getHeroSlides = () => heroSlideService.getAll();
