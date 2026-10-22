"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

type HeroSlide = {
  id: number;
  backgroundImageUrl: string | null;
  foregroundImageUrl: string | null;
  displayOrder: number;
  isActive: boolean;
};

const API_URL = process.env.NEXT_PUBLIC_API_URL || "";

function resolveImageUrl(imageUrl: string | null): string | null {
  if (!imageUrl) return null;

  if (/^https?:\/\//i.test(imageUrl)) {
    return imageUrl;
  }

  const backendBase = API_URL.replace(/\/api\/?$/, "").replace(/\/$/, "");

  return `${backendBase}${imageUrl.startsWith("/") ? "" : "/"}${imageUrl}`;
}

export default function HeroSlider() {
  const [slides, setSlides] = useState<HeroSlide[]>([]);
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function loadSlides() {
      try {
        const baseUrl = API_URL.replace(/\/$/, "");
        const endpoint = baseUrl.endsWith("/api")
          ? `${baseUrl}/hero-slides`
          : `${baseUrl}/api/hero-slides`;

        const response = await fetch(endpoint, {
          credentials: "include",
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error(`Failed to load hero slides: ${response.status}`);
        }

        const result = await response.json();
        const activeSlides: HeroSlide[] = (result.data ?? [])
          .filter((slide: HeroSlide) => slide.isActive)
          .sort(
            (a: HeroSlide, b: HeroSlide) => a.displayOrder - b.displayOrder,
          );

        if (!cancelled) {
          setSlides(activeSlides);
          setCurrent(0);
        }
      } catch (error) {
        console.error("Failed to load hero slides:", error);
      }
    }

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

  if (slides.length === 0) return null;

  const slide = slides[current];
  const backgroundImage = resolveImageUrl(slide.backgroundImageUrl);
  const foregroundImage = resolveImageUrl(slide.foregroundImageUrl);

  return (
    <section className="w-full" aria-label="Featured images">
      {backgroundImage && (
        <div className="relative aspect-video w-full overflow-hidden">
          <Image
            key={backgroundImage}
            src={backgroundImage}
            alt="Featured background"
            fill
            priority
            sizes="100vw"
            className="object-contain"
          />
        </div>
      )}

      {foregroundImage && (
        <div className="relative mx-auto aspect-video w-full max-w-7xl overflow-hidden">
          <Image
            key={foregroundImage}
            src={foregroundImage}
            alt="Featured foreground"
            fill
            priority
            sizes="(max-width: 1280px) 100vw, 1280px"
            className="object-contain"
          />
        </div>
      )}
    </section>
  );
}
