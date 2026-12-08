import { cn } from "@/lib/utils"
import type { ProductColorOption, ProductSizeOption } from "@/types"

interface ProductStockInfoProps {
  colors: ProductColorOption[]
  sizes: ProductSizeOption[]
}

export function ProductStockInfo({ colors, sizes }: ProductStockInfoProps) {
  return (
    <div className="space-y-5 border-y border-border py-5">
      <div>
        <h2 className="text-sm font-semibold text-ink">Colors in stock</h2>
        <ul className="mt-2.5 flex flex-wrap gap-2.5">
          {colors.map((color) => (
            <li
              key={color.name}
              className={cn(
                "inline-flex items-center gap-2 rounded-full border border-border bg-white px-3 py-1.5 text-xs font-medium text-ink",
                !color.inStock && "bg-muted/50 text-muted-foreground opacity-60"
              )}
            >
              <span
                aria-hidden="true"
                className="size-3.5 shrink-0 rounded-full border border-black/15"
                style={{ backgroundColor: color.hex }}
              />
              <span>{color.name}</span>
              {!color.inStock && (
                <span className="text-[11px] text-muted-foreground">
                  · Out of stock
                </span>
              )}
            </li>
          ))}
        </ul>
      </div>

      <div>
        <h2 className="text-sm font-semibold text-ink">Sizes in stock</h2>
        <ul className="mt-2.5 flex flex-wrap gap-2">
          {sizes.map((size) => (
            <li
              key={size.label}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-lg border border-border bg-white px-3 py-1.5 text-xs font-medium text-ink",
                !size.inStock && "bg-muted/50 text-muted-foreground opacity-60"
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
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
