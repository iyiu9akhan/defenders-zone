"use client"

import * as React from "react"
import Link from "next/link"
import Autoplay from "embla-carousel-autoplay"
import {
  Carousel as ShadcnCarousel,
  CarouselContent,
  CarouselItem,
  type CarouselApi,
} from "@/components/ui/carousel"
import { banners } from "@/data/banners"
import { cn } from "@/lib/utils"

function subscribeReducedMotion(callback: () => void) {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)")
  mq.addEventListener("change", callback)
  return () => mq.removeEventListener("change", callback)
}

function getReducedMotionSnapshot() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches
}

function getReducedMotionServerSnapshot() {
  return false
}

const Carousel = () => {
  const [api, setApi] = React.useState<CarouselApi>()
  const [selectedIndex, setSelectedIndex] = React.useState(0)
  const reducedMotion = React.useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot
  )

  const autoplayPlugin = React.useMemo(
    () =>
      Autoplay({
        delay: 3000,
        stopOnInteraction: false,
        stopOnMouseEnter: true,
      }),
    []
  )

  React.useEffect(() => {
    if (!api) return
    const onSelect = () => setSelectedIndex(api.selectedScrollSnap())
    api.on("select", onSelect)
    api.on("reInit", onSelect)
    return () => {
      api.off("select", onSelect)
      api.off("reInit", onSelect)
    }
  }, [api])

  return (
    <section
      aria-label="Featured promotions"
      className="mx-auto max-w-7xl px-4 pt-4 sm:px-6 lg:px-8"
    >
      <div className="relative overflow-hidden rounded-2xl bg-ink">
        <ShadcnCarousel
          setApi={setApi}
          opts={{
            loop: true,
            duration: reducedMotion ? 0 : 25,
          }}
          plugins={[autoplayPlugin]}
          className="w-full"
        >
          <CarouselContent className="ml-0">
            {banners.map((banner, index) => (
              <CarouselItem key={banner.id} className="pl-0">
                <div className="relative lg:flex lg:aspect-[2.9/1] lg:items-center">
                  {/* Image: mobile e upore alada block, desktop (lg+) e pura background */}
                  <div className="relative aspect-[4/3] w-full sm:aspect-[16/10] lg:absolute lg:inset-0 lg:aspect-auto">
                    <picture>
                      {/* Desktop banner (2432x840) */}
                      <source media="(min-width: 1024px)" srcSet={banner.image} />
                      {/* Mobile / tablet banner (1320x990), na thakle desktop image fallback */}
                      <img
                        src={banner.mobileImage ?? banner.image}
                        alt={banner.alt}
                        loading={index === 0 ? "eager" : "lazy"}
                        decoding="async"
                        className="size-full object-cover object-center lg:object-right"
                      />
                    </picture>
                  </div>

                  {/* Text: mobile e image er niche (fade er upor halka overlap), desktop e left e */}
                  <div className="relative z-10 -mt-10 px-5 pb-14 sm:-mt-12 sm:px-8 lg:mt-0 lg:max-w-md lg:px-12 lg:py-8 lg:pb-8 xl:max-w-xl xl:px-14">
                    <span className="inline-block rounded-full bg-brand px-3 py-1 text-[11px] font-semibold tracking-wider text-white uppercase">
                      {banner.eyebrow}
                    </span>
                    <h1 className="mt-3 text-[26px] leading-tight font-bold tracking-tight text-white sm:text-3xl lg:text-4xl xl:text-5xl">
                      {banner.title}
                    </h1>
                    <p className="mt-2 max-w-md text-sm leading-relaxed text-white/80 sm:text-base">
                      {banner.subtitle}
                    </p>
                    <div className="mt-5">
                      <Link
                        href={banner.ctaHref}
                        className="inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-brand px-6 text-sm font-semibold text-white transition-colors hover:bg-brand-dark sm:w-auto"
                      >
                        {banner.ctaLabel}
                      </Link>
                    </div>
                  </div>
                </div>
              </CarouselItem>
            ))}
          </CarouselContent>
        </ShadcnCarousel>

        <div
          className="absolute bottom-1 left-1/2 z-20 flex -translate-x-1/2 items-center gap-1 lg:bottom-3"
          role="tablist"
          aria-label="Slide pagination"
        >
          {banners.map((banner, index) => {
            const active = index === selectedIndex
            return (
              <button
                key={banner.id}
                type="button"
                role="tab"
                aria-selected={active}
                aria-label={`Go to slide ${index + 1}`}
                onClick={() => api?.scrollTo(index)}
                className="inline-flex size-11 items-center justify-center "
              >
                <span
                  className={cn(
                    "block h-2 rounded-full transition-all cursor-pointer",
                    active ? "w-6 bg-brand" : "w-2 bg-white/60 hover:bg-white"
                  )}
                />
              </button>
            )
          })}
        </div>
      </div>
    </section>
  )
}

export default Carousel