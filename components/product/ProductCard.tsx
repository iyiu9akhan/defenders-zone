"use client"

import * as React from "react"
import Link from "next/link"
import { SafeImage } from "@/components/ui/SafeImage"
import { formatPrice } from "@/lib/format"
import { cn } from "@/lib/utils"
import type { Product } from "@/types"

interface ProductCardProps {
  product: Product
}

export function ProductCard({ product }: ProductCardProps) {
  const defaultColor =
    product.colors.find((c) => c.inStock && c.images.length > 0) ??
    product.colors.find((c) => c.images.length > 0) ??
    product.colors[0]

  const [activeColorName, setActiveColorName] = React.useState(
    defaultColor?.name ?? ""
  )

  const activeColor =
    product.colors.find((c) => c.name === activeColorName) ?? defaultColor
  const primaryImage = activeColor?.images[0] ?? "/products/placeholder.svg"

  const isOutOfStock =
    !product.colors.some((c) => c.inStock) ||
    !product.sizes.some((s) => s.inStock)

  return (
    <Link
      href={`/products/${product.slug}`}
      className="group flex flex-col rounded-2xl border border-transparent bg-white p-2.5 transition-all hover:border-border hover:shadow-sm"
    >
      <div className="relative aspect-square overflow-hidden rounded-2xl bg-[#F4F4F6]">
        <SafeImage
          src={primaryImage}
          alt={`${product.name}${activeColor ? ` - ${activeColor.name}` : ""}`}
          width={1200}
          height={1200}
          className="size-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
        {isOutOfStock && (
          <span className="absolute top-3 left-3 rounded-full bg-ink px-3 py-1 text-[11px] font-bold tracking-wide text-white">
            Stock Out
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col justify-between px-1 pt-3 pb-1">
        <div>
          <p className="text-xs font-medium text-muted-foreground">
            {product.brand} · Code: {product.code}
          </p>
          <h3 className="mt-0.5 text-sm font-bold text-ink transition-colors group-hover:text-brand sm:text-base">
            {product.name}
          </h3>
          <p className="mt-1 text-sm font-bold text-ink sm:text-base">
            {formatPrice(product.price)}
          </p>
        </div>

        <div className="mt-2.5 flex items-center gap-1.5" aria-label="Colors">
          {product.colors.map((color) => {
            const canPreview = color.inStock && color.images.length > 0
            const isSelected = activeColor?.name === color.name
            const label = color.inStock
              ? color.name
              : `${color.name} (Out of stock)`

            return (
              <button
                key={color.name}
                type="button"
                disabled={!color.inStock}
                title={label}
                aria-label={label}
                aria-pressed={isSelected}
                onMouseEnter={() => {
                  if (canPreview) setActiveColorName(color.name)
                }}
                onClick={(e) => {
                  e.preventDefault()
                  e.stopPropagation()
                  if (canPreview) setActiveColorName(color.name)
                }}
                className={cn(
                  "size-5 rounded-full border border-black/25 transition-transform",
                  isSelected && "ring-2 ring-brand ring-offset-1",
                  canPreview && "cursor-pointer hover:scale-110",
                  !color.inStock && "cursor-not-allowed opacity-45"
                )}
                style={{ backgroundColor: color.hex }}
              />
            )
          })}
        </div>
      </div>
    </Link>
  )
}
