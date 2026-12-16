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

const PLACEHOLDER_SRC = "/products/placeholder.svg"

// Keep decoded Image instances referenced so the browser keeps them cached
const imageCache = new Map<string, HTMLImageElement>()

export function preloadImage(src: string): Promise<void> {
  if (!src) return Promise.resolve()

  let img = imageCache.get(src)
  if (!img) {
    img = new window.Image()
    img.src = src
    imageCache.set(src, img)
  }

  if (typeof img.decode === "function") {
    return img.decode().catch(() => undefined)
  }

  if (img.complete) return Promise.resolve()

  return new Promise((resolve) => {
    img!.addEventListener("load", () => resolve(), { once: true })
    img!.addEventListener("error", () => resolve(), { once: true })
  })
}

export function preloadImageList(urls: string[]) {
  for (const url of urls) {
    if (url) void preloadImage(url)
  }
}

interface ProductGalleryProps {
  images: string[]
  preloadImages?: string[]
  productName: string
  colorName: string
  inStock: boolean
}

const VIEW_LABELS = [
  "front view",
  "pack of 3",
  "back view",
  "fabric closeup",
] as const

function getAltText(
  productName: string,
  colorName: string,
  index: number
): string {
  const view = VIEW_LABELS[index] ?? `view ${index + 1}`
  return `${productName} in ${colorName.toLowerCase()} – ${view}`
}

interface LayerData {
  src: string
  alt: string
}

export function ProductGallery({
  images,
  preloadImages,
  productName,
  colorName,
  inStock,
}: ProductGalleryProps) {
  const [selection, setSelection] = React.useState({ colorName, index: 0 })
  const selectedIndex =
    selection.colorName === colorName ? selection.index : 0

  const targetSrc = images[selectedIndex] ?? images[0] ?? PLACEHOLDER_SRC
  const targetAlt = getAltText(productName, colorName, selectedIndex)

  // Two persistent stacked layers (0 and 1); never swap src on the visible layer
  const [activeLayer, setActiveLayer] = React.useState<0 | 1>(0)
  const [layers, setLayers] = React.useState<[LayerData, LayerData]>([
    { src: targetSrc, alt: targetAlt },
    { src: targetSrc, alt: targetAlt },
  ])
  const [failedSrcs, setFailedSrcs] = React.useState<Record<string, boolean>>({})

  // Badge state synced with main image crossfade
  const [badge, setBadge] = React.useState({ colorName, inStock })

  // Stable thumbnail rail state (never unmounted on color change)
  const [railImages, setRailImages] = React.useState<string[]>(images)
  const [railColor, setRailColor] = React.useState(colorName)
  const [railVisible, setRailVisible] = React.useState(true)

  const activeLayerRef = React.useRef<0 | 1>(0)
  const layersRef = React.useRef<[LayerData, LayerData]>(layers)
  const requestIdRef = React.useRef(0)
  const railTimerRef = React.useRef<number | null>(null)

  const [mobileApi, setMobileApi] = React.useState<CarouselApi>()

  // Preload current color immediately, and all other colors after idle
  React.useEffect(() => {
    preloadImageList(images)

    if (!preloadImages || preloadImages.length === 0) return
    const others = preloadImages.filter((u) => !images.includes(u))
    if (others.length === 0) return

    if (typeof window.requestIdleCallback === "function") {
      const id = window.requestIdleCallback(() => preloadImageList(others))
      return () => window.cancelIdleCallback(id)
    }
    const timer = window.setTimeout(() => preloadImageList(others), 150)
    return () => window.clearTimeout(timer)
  }, [images, preloadImages])

  // Reset mobile carousel to first slide when color changes
  React.useEffect(() => {
    mobileApi?.scrollTo(0, true)
  }, [colorName, mobileApi])

  React.useEffect(() => {
    if (!mobileApi) return
    const onSelect = () =>
      setSelection({ colorName, index: mobileApi.selectedScrollSnap() })
    mobileApi.on("select", onSelect)
    return () => {
      mobileApi.off("select", onSelect)
    }
  }, [mobileApi, colorName])

  // Two-layer decode-then-crossfade for main image
  React.useEffect(() => {
    const currentLayer = activeLayerRef.current
    const currentData = layersRef.current[currentLayer]
    if (currentData.src === targetSrc) {
      setBadge({ colorName, inStock })
      return
    }

    const reqId = ++requestIdRef.current
    let cancelled = false

    void preloadImage(targetSrc).then(() => {
      if (cancelled || requestIdRef.current !== reqId) return

      const nextLayer: 0 | 1 = currentLayer === 0 ? 1 : 0
      const nextLayers: [LayerData, LayerData] = [
        nextLayer === 0 ? { src: targetSrc, alt: targetAlt } : layersRef.current[0],
        nextLayer === 1 ? { src: targetSrc, alt: targetAlt } : layersRef.current[1],
      ]
      layersRef.current = nextLayers
      setLayers(nextLayers)

      requestAnimationFrame(() => {
        if (cancelled || requestIdRef.current !== reqId) return
        activeLayerRef.current = nextLayer
        setActiveLayer(nextLayer)
        setBadge({ colorName, inStock })
      })
    })

    return () => {
      cancelled = true
    }
  }, [targetSrc, targetAlt, colorName, inStock])

  // Fade out thumbnail rail -> swap srcs -> fade in (without unmounting)
  React.useEffect(() => {
    if (railColor === colorName && railImages === images) return

    if (railTimerRef.current !== null) {
      window.clearTimeout(railTimerRef.current)
    }

    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const fadeOutMs = reduced ? 40 : 150

    const rafId = window.requestAnimationFrame(() => {
      setRailVisible(false)
      railTimerRef.current = window.setTimeout(() => {
        setRailImages(images)
        setRailColor(colorName)
        window.requestAnimationFrame(() => {
          setRailVisible(true)
        })
      }, fadeOutMs)
    })

    return () => {
      window.cancelAnimationFrame(rafId)
      if (railTimerRef.current !== null) {
        window.clearTimeout(railTimerRef.current)
      }
    }
  }, [colorName, images, railColor, railImages])

  function handleLayerError(src: string) {
    if (!src || src === PLACEHOLDER_SRC || failedSrcs[src]) return
    if (process.env.NODE_ENV === "development") {
      console.warn("Image failed to load:", src)
    }
    setFailedSrcs((prev) => ({ ...prev, [src]: true }))
  }

  const slotCount = Math.max(4, railImages.length)
  const slots = Array.from({ length: slotCount }, (_, i) => railImages[i] ?? null)

  if (images.length === 0) {
    return (
      <div className="relative aspect-square w-full overflow-hidden rounded-2xl bg-[#F4F4F6]">
        <SafeImage
          src={PLACEHOLDER_SRC}
          alt={`${productName} in ${colorName.toLowerCase()}`}
          width={1200}
          height={1200}
          className="size-full object-cover"
        />
        <span className="absolute bottom-4 left-4 rounded-full bg-white/95 px-3.5 py-1.5 text-xs font-semibold text-ink shadow-xs transition-opacity duration-200 motion-reduce:duration-75">
          {colorName}
          {!inStock ? " · Out of stock" : ""}
        </span>
      </div>
    )
  }

  return (
    <div>
      {/* Mobile: large swipeable gallery */}
      <div className="md:hidden">
        <div className="overflow-hidden rounded-2xl bg-[#F4F4F6]">
          <Carousel setApi={setMobileApi} opts={{ loop: images.length > 1 }}>
            <CarouselContent className="ml-0">
              {images.map((src, idx) => (
                <CarouselItem key={idx} className="pl-0">
                  <div className="relative aspect-square w-full bg-[#F4F4F6]">
                    <SafeImage
                      src={src}
                      alt={getAltText(productName, colorName, idx)}
                      width={1200}
                      height={1200}
                      fetchPriority={idx === 0 ? "high" : undefined}
                      loading={idx === 0 ? "eager" : undefined}
                      className="size-full object-cover"
                    />
                    <span className="absolute bottom-3 left-3 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-ink shadow-xs transition-opacity duration-200 motion-reduce:duration-75">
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
                    "block h-2 rounded-full transition-[width,background-color] duration-200 motion-reduce:duration-75",
                    selectedIndex === idx ? "w-5 bg-brand" : "w-2 bg-border"
                  )}
                />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Desktop: fixed-slot thumbnail rail on left, two stacked crossfade layers on right */}
      <div className="hidden gap-4 md:flex">
        <div className="flex w-20 shrink-0 flex-col gap-2.5">
          {slots.map((src, idx) => {
            if (!src) {
              return (
                <div
                  key={idx}
                  aria-hidden="true"
                  className="aspect-square w-20 rounded-xl bg-[#F4F4F6]/60 opacity-0"
                />
              )
            }

            const active = idx === selectedIndex
            const resolvedSrc = failedSrcs[src] ? PLACEHOLDER_SRC : src

            return (
              <button
                key={idx}
                type="button"
                onClick={() => setSelection({ colorName, index: idx })}
                aria-label={`Select ${railColor} view ${idx + 1}`}
                style={{
                  transitionDelay: railVisible ? `${idx * 40}ms` : "0ms",
                }}
                className={cn(
                  "relative aspect-square w-20 overflow-hidden rounded-xl border-2 bg-[#F4F4F6] transition-[opacity,border-color,box-shadow] duration-200 motion-reduce:duration-75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2",
                  railVisible ? "opacity-100" : "opacity-0",
                  active
                    ? "border-brand shadow-xs"
                    : "border-transparent hover:border-border"
                )}
              >
                <img
                  src={resolvedSrc}
                  alt={getAltText(productName, railColor, idx)}
                  width={1200}
                  height={1200}
                  onError={() => handleLayerError(src)}
                  style={{
                    backfaceVisibility: "hidden",
                    transform: "translateZ(0)",
                  }}
                  className="size-full object-cover cursor-pointer"
                />
              </button>
            )
          })}
        </div>

        <div className="relative aspect-square flex-1 overflow-hidden rounded-2xl bg-[#F4F4F6]">
          {([0, 1] as const).map((layerIdx) => {
            const layer = layers[layerIdx]
            const isVisible = activeLayer === layerIdx
            const resolvedSrc = failedSrcs[layer.src]
              ? PLACEHOLDER_SRC
              : layer.src

            return (
              <img
                key={layerIdx}
                src={resolvedSrc}
                alt={layer.alt}
                width={1200}
                height={1200}
                fetchPriority={isVisible ? "high" : undefined}
                loading="eager"
                onError={() => handleLayerError(layer.src)}
                style={{
                  backfaceVisibility: "hidden",
                  transform: "translateZ(0)",
                }}
                className={cn(
                  "absolute inset-0 size-full object-cover transition-opacity duration-300 ease-in-out will-change-[opacity] motion-reduce:duration-75",
                  isVisible ? "z-1 opacity-100" : "z-0 opacity-0"
                )}
              />
            )
          })}

          <span className="absolute bottom-4 left-4 z-10 rounded-full bg-white/95 px-3.5 py-1.5 text-xs font-semibold text-ink shadow-xs transition-[opacity,background-color,color] duration-200 motion-reduce:duration-75">
            {badge.colorName}
            {!badge.inStock ? " · Out of stock" : ""}
          </span>
        </div>
      </div>
    </div>
  )
}
