"use client"

import * as React from "react"
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  type CarouselApi,
} from "@/components/ui/carousel"
import { SafeImage } from "@/components/ui/SafeImage"
import { cn } from "@/lib/utils"

interface ProductGalleryProps {
  images: string[]
  productName: string
  colorName: string
  inStock: boolean
}

export function ProductGallery({
  images,
  productName,
  colorName,
  inStock,
}: ProductGalleryProps) {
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

  if (images.length === 0) {
    return (
      <div className="relative aspect-square w-full overflow-hidden rounded-2xl bg-[#F4F4F6]">
        <SafeImage
          src="/products/placeholder.svg"
          alt={`${productName} in ${colorName}`}
          width={1200}
          height={1200}
          className="size-full object-cover"
        />
        <span className="absolute bottom-4 left-4 rounded-full bg-white/95 px-3.5 py-1.5 text-xs font-semibold text-ink shadow-xs">
          {colorName}
          {!inStock ? " · Out of stock" : ""}
        </span>
      </div>
    )
  }

  const activeImage = images[selectedIndex] ?? images[0]

  return (
    <div>
      {/* Mobile: large swipeable gallery */}
      <div className="md:hidden">
        <div className="overflow-hidden rounded-2xl bg-[#F4F4F6]">
          <Carousel setApi={setMobileApi} opts={{ loop: images.length > 1 }}>
            <CarouselContent className="ml-0">
              {images.map((src, idx) => (
                <CarouselItem key={`${src}-${idx}`} className="pl-0">
                  <div className="relative aspect-square w-full">
                    <SafeImage
                      src={src}
                      alt={`${productName} in ${colorName} - view ${idx + 1}`}
                      width={1200}
                      height={1200}
                      className="size-full object-cover"
                    />
                    <span className="absolute bottom-3 left-3 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-ink shadow-xs">
                      {colorName}
                      {!inStock ? " · Out of stock" : ""}
                    </span>
                  </div>
                </CarouselItem>
              ))}
            </CarouselContent>
          </Carousel>
        </div>

        {images.length > 1 && (
          <div className="mt-2 flex flex-wrap items-center justify-center gap-1">
            {images.map((_, idx) => (
              <button
                key={idx}
                type="button"
                aria-label={`View ${colorName} image ${idx + 1}`}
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
          {images.map((src, idx) => {
            const active = idx === selectedIndex
            return (
              <button
                key={`${src}-thumb-${idx}`}
                type="button"
                onClick={() => setSelectedIndex(idx)}
                aria-label={`Select ${colorName} view ${idx + 1}`}
                className={cn(
                  "group relative aspect-square overflow-hidden rounded-xl border-2 bg-[#F4F4F6] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2",
                  active
                    ? "border-brand"
                    : "border-transparent hover:border-border"
                )}
              >
                <SafeImage
                  src={src}
                  alt={`${productName} - ${colorName} thumbnail ${idx + 1}`}
                  width={1200}
                  height={1200}
                  className="size-full object-cover"
                />
              </button>
            )
          })}
        </div>

        <div className="relative aspect-square flex-1 overflow-hidden rounded-2xl bg-[#F4F4F6]">
          <SafeImage
            src={activeImage}
            alt={`${productName} in ${colorName}`}
            width={1200}
            height={1200}
            className="size-full object-cover"
          />
          <span className="absolute bottom-4 left-4 rounded-full bg-white/95 px-3.5 py-1.5 text-xs font-semibold text-ink shadow-xs">
            {colorName}
            {!inStock ? " · Out of stock" : ""}
          </span>
        </div>
      </div>
    </div>
  )
}
