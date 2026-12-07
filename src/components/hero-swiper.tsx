"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  type CarouselApi,
} from "@/components/ui/carousel";
import { cn } from "@/lib/utils";

export interface HeroSlide {
  image: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  ctaHref: string;
}

export function HeroSwiper({ slides }: { slides: HeroSlide[] }) {
  const [api, setApi] = useState<CarouselApi>();
  const [selected, setSelected] = useState(0);

  useEffect(() => {
    if (!api) return;
    const onSelect = () => setSelected(api.selectedScrollSnap());
    onSelect();
    api.on("select", onSelect);
    const timer = window.setInterval(() => {
      if (api.canScrollNext()) api.scrollNext();
      else api.scrollTo(0);
    }, 5000);
    return () => {
      api.off("select", onSelect);
      window.clearInterval(timer);
    };
  }, [api]);

  if (slides.length === 0) return null;

  return (
    <Carousel setApi={setApi} opts={{ loop: true }} className="overflow-hidden" aria-label="Featured promotions">
      <CarouselContent className="-ml-0">
        {slides.map((slide, i) => (
          <CarouselItem key={i} className="pl-0">
            <div className="relative h-[320px] w-full sm:h-[400px] lg:h-[460px]">
              <Image
                src={slide.image}
                alt=""
                fill
                priority={i === 0}
                sizes="100vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-green-700/25" />
              <div className="absolute inset-0 bg-gradient-to-r from-black/55 via-black/25 to-transparent" />
              <div className="absolute inset-0 flex items-center">
                <div className="max-w-xl px-6 text-white sm:px-10">
                  <h2 className="text-3xl font-extrabold leading-tight drop-shadow sm:text-4xl lg:text-5xl">{slide.title}</h2>
                  <p className="mt-3 text-base text-white/90 sm:text-lg">{slide.subtitle}</p>
                  <Link
                    href={slide.ctaHref}
                    className="mt-6 inline-flex h-11 items-center gap-2 rounded-full bg-green-600 px-6 font-semibold text-white shadow-lg transition hover:bg-green-700 focus-visible:outline-2 focus-visible:outline-white"
                  >
                    {slide.ctaLabel} <ArrowRight className="size-4" />
                  </Link>
                </div>
              </div>
            </div>
          </CarouselItem>
        ))}
      </CarouselContent>
      <CarouselPrevious className="left-4 border-0 bg-white/90 shadow hover:bg-white" />
      <CarouselNext className="right-4 border-0 bg-white/90 shadow hover:bg-white" />
      <div className="absolute bottom-4 left-1/2 z-10 flex -translate-x-1/2 gap-2" role="tablist" aria-label="Slides">
        {slides.map((_, i) => (
          <button
            key={i}
            type="button"
            role="tab"
            aria-selected={selected === i}
            aria-label={`Go to slide ${i + 1}`}
            onClick={() => api?.scrollTo(i)}
            className={cn(
              "h-2.5 rounded-full transition-all focus-visible:outline-2 focus-visible:outline-white",
              selected === i ? "w-8 bg-green-500" : "w-2.5 bg-white/70 hover:bg-white",
            )}
          />
        ))}
      </div>
    </Carousel>
  );
}

export default HeroSwiper;
