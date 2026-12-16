"use client"

import { preloadImageList } from "@/components/product/ProductGallery"
import { cn } from "@/lib/utils"
import type {
  ProductColorOption,
  ProductSizeOption,
  SockLength,
} from "@/types"

interface ProductStockInfoProps {
  colors: ProductColorOption[]
  selectedColorName: string
  onSelectColor: (color: ProductColorOption) => void
  sizes: ProductSizeOption[]
  selectedSize: SockLength
  onSelectSize: (size: SockLength) => void
}

// Color preview chips (all clickable) and selectable size chips (out-of-stock disabled)
export function ProductStockInfo({
  colors,
  selectedColorName,
  onSelectColor,
  sizes,
  selectedSize,
  onSelectSize,
}: ProductStockInfoProps) {
  return (
    <div className="space-y-5 border-y border-border py-5">
      <div>
        <h2 className="text-sm font-semibold text-ink">Color</h2>
        <div className="mt-2.5 flex flex-wrap gap-2.5">
          {colors.map((color) => {
            const active = selectedColorName === color.name
            return (
              <button
                key={color.name}
                type="button"
                onClick={() => onSelectColor(color)}
                onMouseEnter={() => preloadImageList(color.images)}
                onFocus={() => preloadImageList(color.images)}
                onTouchStart={() => preloadImageList(color.images)}
                aria-pressed={active}
                title={
                  color.inStock
                    ? `Show ${color.name} photos`
                    : `${color.name} (Out of stock)`
                }
                className={cn(
                  "inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border bg-white px-3.5 py-1.5 text-xs font-medium text-ink transition-[background-color,border-color,color,opacity] duration-200 motion-reduce:duration-75",
                  active &&
                    "border-brand bg-brand-soft font-semibold text-brand",
                  !active && color.inStock && "border-border hover:border-ink/40",
                  !active &&
                    !color.inStock &&
                    "border-border bg-muted/50 text-muted-foreground opacity-65 hover:opacity-90",
                  active && !color.inStock && "opacity-90"
                )}
              >
                <span
                  aria-hidden="true"
                  className="size-3.5 shrink-0 rounded-full border border-black/25"
                  style={{ backgroundColor: color.hex }}
                />
                <span>{color.name}</span>
                {!color.inStock && (
                  <span className="text-[11px] text-muted-foreground">
                    · Out of stock
                  </span>
                )}
              </button>
            )
          })}
        </div>
      </div>

      <div>
        <h2 className="text-sm font-semibold text-ink">Size</h2>
        <div className="mt-2.5 flex flex-wrap gap-2">
          {sizes.map((size) => {
            const active = selectedSize === size.label
            return (
              <button
                key={size.label}
                type="button"
                disabled={!size.inStock}
                onClick={() => onSelectSize(size.label)}
                aria-pressed={active}
                className={cn(
                  "inline-flex min-h-11 items-center gap-1.5 rounded-lg border px-3.5 py-1.5 text-xs font-medium transition-colors",
                  size.inStock &&
                    active &&
                    "cursor-pointer border-brand bg-brand-soft font-semibold text-brand",
                  size.inStock &&
                    !active &&
                    "cursor-pointer border-border bg-white text-ink hover:border-ink/40",
                  !size.inStock &&
                    "cursor-not-allowed border-border bg-muted/50 text-muted-foreground opacity-60"
                )}
              >
                <span className={cn(!size.inStock && "line-through")}>
                  {size.label}
                </span>
                {!size.inStock && (
                  <span className="text-[11px] text-muted-foreground">
                    Out of stock
                  </span>
                )}
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
