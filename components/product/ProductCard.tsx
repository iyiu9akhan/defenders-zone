"use client"

import * as React from "react"
import Link from "next/link"
import { Check, ShoppingBag } from "lucide-react"
import { useCart } from "@/components/cart/CartProvider"
import { ProductCode } from "@/components/product/ProductCode"
import { Price } from "@/components/ui/Price"
import { SafeImage } from "@/components/ui/SafeImage"
import { useToast } from "@/components/ui/ToastProvider"
import { cn } from "@/lib/utils"
import type { Product } from "@/types"

interface ProductCardProps {
  product: Product
  eager?: boolean
}

// Product summary card with color preview swatches and quick Add to cart button
export function ProductCard({ product, eager = false }: ProductCardProps) {
  const { addItem } = useCart()
  const { showToast } = useToast()

  const defaultColor =
    product.colors.find((c) => c.inStock && c.images.length > 0) ??
    product.colors.find((c) => c.images.length > 0) ??
    product.colors[0]

  const [activeColorName, setActiveColorName] = React.useState(
    defaultColor?.name ?? ""
  )
  const [justAdded, setJustAdded] = React.useState(false)

  const activeColor =
    product.colors.find((c) => c.name === activeColorName) ?? defaultColor
  const primaryImage = activeColor?.images[0] ?? "/products/placeholder.svg"

  const firstInStockSize = product.sizes.find((s) => s.inStock)
  const isProductOutOfStock =
    !product.colors.some((c) => c.inStock) || !firstInStockSize
  const canAddActiveColor =
    Boolean(activeColor?.inStock) && Boolean(firstInStockSize)

  function handleQuickAdd() {
    if (!canAddActiveColor || !activeColor || !firstInStockSize) return
    addItem({
      productId: product.id,
      productCode: product.code,
      slug: product.slug,
      name: product.name,
      color: activeColor.name,
      size: firstInStockSize.label,
      price: product.price,
      image: primaryImage,
      quantity: 1,
    })
    setJustAdded(true)
    showToast({
      title: "Added to cart",
      description: `${product.name} (${activeColor.name}, ${firstInStockSize.label})`,
      actionLabel: "View cart",
      actionHref: "/cart",
    })
    window.setTimeout(() => setJustAdded(false), 1500)
  }

  return (
    <div className="group flex flex-col rounded-2xl border border-transparent bg-white p-2.5 transition-all hover:border-border hover:shadow-sm">
      <Link href={`/products/${product.slug}`} prefetch={false} className="block">
        <div className="relative aspect-square overflow-hidden rounded-2xl bg-[#F4F4F6]">
          <SafeImage
            src={primaryImage}
            alt={`${product.name}${activeColor ? ` - ${activeColor.name}` : ""}`}
            width={1200}
            height={1200}
            loading={eager ? "eager" : "lazy"}
            decoding={eager ? undefined : "async"}
            className="size-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
          {isProductOutOfStock && (
            <span className="absolute top-3 left-3 rounded-full bg-ink px-3 py-1 text-[11px] font-bold tracking-wide text-white">
              Stock Out
            </span>
          )}
        </div>

        <div className="px-1 pt-3">
          <div className="flex flex-wrap items-center justify-between gap-1.5">
            <span className="text-xs font-semibold text-muted-foreground">
              {product.brand}
            </span>
            <ProductCode code={product.code} className="hidden md:block" />
          </div>
          <h3 className="mt-1.5 line-clamp-2 text-sm font-semibold text-ink transition-colors group-hover:text-brand sm:text-base md:line-clamp-1">
            {product.name}
          </h3>
          <p className="mt-1">
            <Price amount={product.price} className="text-sm sm:text-base" />
          </p>
        </div>
      </Link>

      <div className="mt-auto flex flex-col gap-2.5 px-1 pt-2.5 pb-1">
        <div className="flex items-center gap-1.5" aria-label="Colors">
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
                onClick={() => {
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

        <button
          type="button"
          disabled={!canAddActiveColor}
          onClick={handleQuickAdd}
          className={cn(
            "inline-flex min-h-11 w-full items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors sm:text-sm",
            canAddActiveColor
              ? "cursor-pointer border-border bg-white text-ink hover:border-brand hover:text-brand"
              : "cursor-not-allowed border-border bg-muted/60 text-muted-foreground"
          )}
        >
          {!canAddActiveColor ? (
            <span>Stock Out</span>
          ) : justAdded ? (
            <>
              <Check className="size-3.5 text-brand" aria-hidden="true" />
              <span>Added</span>
            </>
          ) : (
            <>
              <ShoppingBag className="size-3.5" aria-hidden="true" />
              <span>Add to cart</span>
            </>
          )}
        </button>
      </div>
    </div>
  )
}
