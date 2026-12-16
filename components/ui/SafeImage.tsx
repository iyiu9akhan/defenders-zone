"use client"

import * as React from "react"

interface SafeImageProps {
  src?: string
  fallbackSrc?: string
  alt: string
  className?: string
  width?: number
  height?: number
  fetchPriority?: "high" | "low" | "auto"
  loading?: "eager" | "lazy"
}

export function SafeImage({
  src,
  fallbackSrc = "/products/placeholder.svg",
  alt,
  className,
  width,
  height,
  fetchPriority,
  loading,
}: SafeImageProps) {
  const [failedSrc, setFailedSrc] = React.useState<string | null>(null)
  const resolvedSrc = !src || failedSrc === src ? fallbackSrc : src

  return (
    <img
      src={resolvedSrc}
      alt={alt}
      width={width}
      height={height}
      fetchPriority={fetchPriority}
      loading={loading}
      onError={() => {
        if (src && failedSrc !== src) {
          if (process.env.NODE_ENV === "development") {
            console.warn(`[SafeImage] Failed to load image: ${src}`)
          }
          setFailedSrc(src)
        }
      }}
      className={className}
    />
  )
}
