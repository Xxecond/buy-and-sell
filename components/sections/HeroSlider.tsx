"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

export type HeroSlide = {
  id: number;
  backgroundImageUrl: string | null;
  foregroundImageUrl: string | null;
  displayOrder: number;
  isActive: boolean;
};

type HeroSliderProps = {
  slides: HeroSlide[];
};

const API_URL = process.env.NEXT_PUBLIC_API_URL || "";

function resolveImageUrl(imageUrl: string | null): string | null {
  if (!imageUrl) return null;

  if (/^https?:\/\//i.test(imageUrl)) {
    console.log("passed.");
    return imageUrl;
  }

  const backendBase = API_URL.replace(/\/api\/?$/, "").replace(/\/$/, "");

  return `${backendBase}${imageUrl.startsWith("/") ? "" : "/"}${imageUrl}`;
}

export default function HeroSlider({ slides }: HeroSliderProps) {
  const [current, setCurrent] = useState(0);
  console.log("passed_2.");

  useEffect(() => {
    setCurrent(0);
  }, [slides]);

  useEffect(() => {
    if (slides.length <= 1) return;

    const timer = window.setInterval(() => {
      setCurrent((previous) => (previous + 1) % slides.length);
    }, 5000);

    return () => window.clearInterval(timer);
  }, [slides.length]);

  if (slides.length === 0) return null;

  const slide = slides[current];

  if (!slide) return null;
  console.log("passe_3");
  const backgroundImage = resolveImageUrl(slide.backgroundImageUrl);
  const foregroundImage = resolveImageUrl(slide.foregroundImageUrl);
  console.log("BACKGROUND_IMAGE", backgroundImage);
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
            sizes="(max-width: 1280px) 100vw, 1280px"
            className="object-contain"
          />
        </div>
      )}
    </section>
  );
}
