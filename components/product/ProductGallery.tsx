"use client"

import * as React from "react"
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  type CarouselApi,
} from "@/components/ui/carousel"
import { cn } from "@/lib/utils"
import type { ProductColorOption } from "@/types"

interface GallerySlide {
  src: string
  colorName: string
  inStock: boolean
}

interface ProductGalleryProps {
  colors: ProductColorOption[]
  productName: string
}

export function ProductGallery({ colors, productName }: ProductGalleryProps) {
  const slides = React.useMemo<GallerySlide[]>(
    () =>
      colors.flatMap((color) =>
        color.images.map((src) => ({
          src,
          colorName: color.name,
          inStock: color.inStock,
        }))
      ),
    [colors]
  )

  const [selectedIndex, setSelectedIndex] = React.useState(0)
  const [mobileApi, setMobileApi] = React.useState<CarouselApi>()

  React.useEffect(() => {
    if (!mobileApi) return
    const onSelect = () => setSelectedIndex(mobileApi.selectedScrollSnap())
    mobileApi.on("select", onSelect)
    return () => {
      mobileApi.off("select", onSelect)
    }
  }, [mobileApi])

  const activeSlide = slides[selectedIndex] ?? slides[0]

  return (
    <div>
      {/* Mobile: large swipeable gallery across all colors */}
      <div className="md:hidden">
        <div className="overflow-hidden rounded-2xl bg-[#F4F4F6]">
          <Carousel setApi={setMobileApi} opts={{ loop: slides.length > 1 }}>
            <CarouselContent className="ml-0">
              {slides.map((slide, idx) => (
                <CarouselItem key={`${slide.src}-${idx}`} className="pl-0">
                  <div className="relative aspect-square w-full">
                    <img
                      src={slide.src}
                      alt={`${productName} in ${slide.colorName}`}
                      className="size-full object-cover"
                    />
                    <span className="absolute bottom-3 left-3 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-ink backdrop-blur-xs">
                      {slide.colorName}
                      {!slide.inStock ? " (Out of stock)" : ""}
                    </span>
                  </div>
                </CarouselItem>
              ))}
            </CarouselContent>
          </Carousel>
        </div>

        {slides.length > 1 && (
          <div className="mt-2 flex flex-wrap items-center justify-center gap-1">
            {slides.map((slide, idx) => (
              <button
                key={`${slide.src}-dot-${idx}`}
                type="button"
                aria-label={`View ${slide.colorName} image ${idx + 1}`}
                onClick={() => mobileApi?.scrollTo(idx)}
                className="inline-flex size-11 items-center justify-center"
              >
                <span
                  className={cn(
                    "block h-2 rounded-full transition-all",
                    selectedIndex === idx ? "w-5 bg-brand" : "w-2 bg-border"
                  )}
                />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Desktop: thumbnails on left, main image with color label on right */}
      <div className="hidden gap-4 md:flex">
        <div className="flex w-20 shrink-0 flex-col gap-2.5">
          {slides.map((slide, idx) => {
            const active = idx === selectedIndex
            return (
              <button
                key={`${slide.src}-thumb-${idx}`}
                type="button"
                onClick={() => setSelectedIndex(idx)}
                aria-label={`Select ${slide.colorName} view ${idx + 1}`}
                className={cn(
                  "group relative aspect-square overflow-hidden rounded-xl border-2 bg-[#F4F4F6] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2",
                  active
                    ? "border-brand"
                    : "border-transparent hover:border-border"
                )}
              >
                <img
                  src={slide.src}
                  alt={`${productName} - ${slide.colorName}`}
                  className="size-full object-cover"
                />
              </button>
            )
          })}
        </div>

        <div className="relative aspect-square flex-1 overflow-hidden rounded-2xl bg-[#F4F4F6]">
          {activeSlide && (
            <>
              <img
                src={activeSlide.src}
                alt={`${productName} in ${activeSlide.colorName}`}
                className="size-full object-cover"
              />
              <span className="absolute bottom-4 left-4 rounded-full bg-white/95 px-3.5 py-1.5 text-xs font-semibold text-ink shadow-xs">
                {activeSlide.colorName}
                {!activeSlide.inStock ? " · Out of stock" : ""}
              </span>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
