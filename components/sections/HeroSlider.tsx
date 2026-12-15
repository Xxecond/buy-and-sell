"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePublicHeroSlides } from "@/features/hero/hooks/useHeroSlides";
import { optimizeCloudinaryImage } from "@/lib/cloudinary";

export type HeroSlide = {
  id: number;
  backgroundImageUrl: string | null;
  foregroundImageUrl: string | null;
  backgroundStyle?: string;
  heading: string | null;
  description: string | null;
  buttonText: string | null;
  buttonLink: string | null;
  textPosition: "left" | "center" | "right";
  verticalPosition: "top" | "center" | "bottom";
  textAlignment: "left" | "center" | "right";
  contentSpacing: "compact" | "normal" | "relaxed" | "spacious";
  textColor: string;
  headingSize: "small" | "medium" | "large" | "extra-large";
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
const horizontalPosition = {
  left: "justify-start",
  center: "justify-center",
  right: "justify-end",
};
const verticalPosition = {
  top: "items-start",
  center: "items-center",
  bottom: "items-end",
};
const textAlignment = {
  left: "text-left",
  center: "text-center",
  right: "text-right",
};
const headingSizes = {
  small: "text-xl sm:text-lg lg:text-3xl",
  medium: "text-xl sm:text-2xl lg:text-4xl",
  large: "text-2xl sm:text-3xl lg:text-5xl",
  "extra-large": "text-3xl sm:text-4xl lg:text-5xl",
};
const contentSpacings = {
  compact: "space-y-2 sm:space-y-4 lg:space-y-7",
  normal: "space-y-4 sm:space-y-8 lg:space-y-10",
  relaxed: "space-y-6 sm:space-y-10 lg:space-y-13",
  spacious: "space-y-8 sm:space-y-12 lg:space-y-16",
};
export default function HeroSlider() {
  const { data, isLoading } = usePublicHeroSlides();
  const slides = data ?? [];
  const [current, setCurrent] = useState(0);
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
  if (isLoading) {
    return (
      <div className="relative aspect-[16/9]  min-[1279]:h-[93vh] w-full animate-pulse bg-slate-200 ">
        <div className="absolute inset-0 bg-gradient-to-r from-slate-300/40 to-transparent" />
      </div>
    );
  }
  if (!slides.length) return null;
  const slide = slides[current];
  if (!slide) return null;
  const backgroundImage = resolveImageUrl(slide.backgroundImageUrl);
  const foregroundImage = resolveImageUrl(slide.foregroundImageUrl);
  const hasForeground = Boolean(foregroundImage);
  const headingSize = headingSizes[slide.headingSize] || headingSizes.large;
  const contentSpacing =
    contentSpacings[slide.contentSpacing] || contentSpacings.normal;
  const horizontal =
    horizontalPosition[slide.textPosition] || horizontalPosition.left;
  const vertical =
    verticalPosition[slide.verticalPosition] || verticalPosition.center;
  const alignment = textAlignment[slide.textAlignment] || textAlignment.left;
  const buttonLink = slide.buttonLink || "/shop";
  const isExternalLink = /^https?:\/\//i.test(buttonLink);
  const textContent = (
    <div
      className={`relative z-20 max-w-[60%] sm:w-[79%] lg:w-[85%] ${
        hasForeground ? "max-w-[75%] sm:max-w-[55%]" : "max-w-[90%]"
      } ${contentSpacing} ${alignment}`}
      style={{ color: slide.textColor || "#ffffff" }}
    >
      {slide.heading && (
        <h1
          className={`${headingSize} font-extrabold leading-tight tracking-tight`}
        >
          {slide.heading}
        </h1>
      )}
      {slide.description && (
        <p
          className={`max-w-xl text-xs leading-relaxed sm:text-base lg:text-lg ${
            slide.textAlignment === "right"
              ? "ml-auto"
              : slide.textAlignment === "center"
                ? "mx-auto"
                : "mr-auto"
          }`}
        >
          {slide.description}
        </p>
      )}
      {slide.buttonText && (
        <div
          className={`flex ${
            slide.textAlignment === "center"
              ? "justify-center"
              : slide.textAlignment === "right"
                ? "justify-end"
                : "justify-start"
          }`}
        >
          {isExternalLink ? (
            <a
              href={buttonLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center rounded-lg bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white shadow-md transition hover:bg-emerald-700 sm:px-6 sm:py-3 sm:text-sm"
            >
              {slide.buttonText}
            </a>
          ) : (
            <Link
              href={buttonLink.startsWith("/") ? buttonLink : `/${buttonLink}`}
              className="inline-flex items-center justify-center rounded-lg bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white shadow-md transition hover:bg-emerald-700 sm:px-6 sm:py-3 sm:text-sm"
            >
              {slide.buttonText}
            </Link>
          )}
        </div>
      )}
    </div>
  );
  return (
    <section
      className="relative w-full overflow-hidden bg-slate-900"
      aria-label="Featured promotions"
    >
      <div className="relative aspect-[16/9]  min-[1279]:h-[93vh] w-full overflow-hidden">
        {/* Background Image */}
        {backgroundImage && (
          <Image
            key={backgroundImage}
            src={optimizeCloudinaryImage(backgroundImage, 1920)}
            alt={slide.heading || "Featured promotion"}
            fill
            preload={current === 0 && Boolean(backgroundImage)}
            fetchPriority={current === 0 ? "high" : "auto"}
            sizes="100vw"
            className="z-0 object-cover"
          />
        )}
        {/* Background Overlay */}
        <div className="absolute inset-0 z-10 bg-gradient-to-r from-black/55 via-black/20 to-transparent" />
        {/* Foreground Image */}
        {foregroundImage && (
          <div className="pointer-events-none absolute inset-y-0 right-0 z-10 flex w-[48%] items-center justify-center sm:w-[45%]">
            <Image
              key={foregroundImage}
              src={foregroundImage}
              alt=""
              fill
              sizes="(max-width: 768px) 50vw, 45vw"
              className="object-contain"
            />
          </div>
        )}
        {/* Dynamic Text Content */}
        <div
          className={`relative z-20 flex w-full h-full p-3 sm:px-5 lg:px-14 sm:py-5 lg:py-10 ${horizontal} ${vertical}`}
        >
          {textContent}
        </div>
      </div>
      {/* Slide Indicators */}
      {slides.length > 1 && (
        <div className="absolute bottom-4 left-1/2 z-30 flex -translate-x-1/2 items-center gap-2 sm:bottom-6">
          {slides.map((item, index) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setCurrent(index)}
              aria-label={`Go to slide ${index + 1}`}
              aria-current={current === index ? "true" : undefined}
              className={`h-2 rounded-full transition-all duration-300 ${
                current === index
                  ? "w-7 bg-white"
                  : "w-2 bg-white/50 hover:bg-white/80"
              }`}
            />
          ))}
        </div>
      )}
    </section>
  );
}
