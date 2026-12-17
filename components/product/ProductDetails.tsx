"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  ArrowLeft,
  Check,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
} from "lucide-react"
import { useCart } from "@/components/cart/CartProvider"
import { ProductCode } from "@/components/product/ProductCode"
import { ProductGallery } from "@/components/product/ProductGallery"
import { ProductStockInfo } from "@/components/product/ProductStockInfo"
import { ProductTabs } from "@/components/product/ProductTabs"
import { RelatedProducts } from "@/components/product/RelatedProducts"
import { Price } from "@/components/ui/Price"
import { useToast } from "@/components/ui/ToastProvider"
import { siteConfig } from "@/config/site"
import {
  getProductBySlug,
  getProducts,
  getRelatedProducts,
} from "@/lib/api"
import { buildRestockInquiryMessage, getWhatsAppUrl } from "@/lib/whatsapp"
import type { Product, SockLength } from "@/types"

const MAX_QUANTITY = 10

interface ProductDetailsProps {
  product: Product
  relatedProducts?: Product[]
  relatedSection?: React.ReactNode
}

function subscribeLocation(callback: () => void) {
  window.addEventListener("popstate", callback)
  return () => window.removeEventListener("popstate", callback)
}

// Product details view with color/size selection, quantity stepper, and cart/order actions
export function ProductDetails({
  product: initialProduct,
  relatedProducts: initialRelatedProducts,
  relatedSection,
}: ProductDetailsProps) {
  const router = useRouter()
  const { addItem } = useCart()
  const { showToast } = useToast()

  const [product, setProduct] = React.useState<Product>(initialProduct)
  const [relatedProducts, setRelatedProducts] = React.useState<Product[]>(
    initialRelatedProducts ?? []
  )

  const defaultColor =
    product.colors.find((c) => c.inStock) ?? product.colors[0]
  const defaultSize =
    product.sizes.find((s) => s.inStock)?.label ?? product.sizes[0]?.label

  const [selectedColor, setSelectedColor] = React.useState(defaultColor)
  const [selectedSize, setSelectedSize] = React.useState<SockLength>(defaultSize)
  const [quantity, setQuantity] = React.useState(1)
  const [addedFeedback, setAddedFeedback] = React.useState(false)

  // Refresh product and related products from the API after mount; silently keep build-time data on failure
  React.useEffect(() => {
    let cancelled = false

    async function refresh() {
      const [productResult, allResult] = await Promise.allSettled([
        getProductBySlug(initialProduct.slug),
        getProducts(),
      ])

      if (cancelled) return

      const freshProduct =
        productResult.status === "fulfilled" && productResult.value
          ? productResult.value
          : null

      if (freshProduct) {
        setProduct(freshProduct)
        setSelectedColor(
          (prev) =>
            freshProduct.colors.find((c) => c.name === prev?.name) ??
            freshProduct.colors.find((c) => c.inStock) ??
            freshProduct.colors[0]
        )
      }

      if (allResult.status === "fulfilled") {
        setRelatedProducts(
          getRelatedProducts(freshProduct ?? initialProduct, allResult.value, 4)
        )
      }
    }

    void refresh()

    return () => {
      cancelled = true
    }
  }, [initialProduct])

  const fallbackUrl = `${siteConfig.siteUrl}/products/${product.slug}`
  const productUrl = React.useSyncExternalStore(
    subscribeLocation,
    () => window.location.href,
    () => fallbackUrl
  )

  // Product-level stock status for the Stock Out badge
  const hasColorInStock = product.colors.some((c) => c.inStock)
  const hasSizeInStock = product.sizes.some((s) => s.inStock)
  const isProductOutOfStock = !hasColorInStock || !hasSizeInStock

  // Selected variant stock status for the action buttons
  const selectedSizeOption = product.sizes.find((s) => s.label === selectedSize)
  const isSelectionInStock =
    Boolean(selectedColor?.inStock) && Boolean(selectedSizeOption?.inStock)

  const restockHref = getWhatsAppUrl(
    buildRestockInquiryMessage(product, productUrl, selectedColor?.name)
  )

  // Build the cart line object for the currently chosen variant
  function buildCartLine() {
    const image =
      selectedColor?.images[0] ?? "/products/placeholder.svg"
    return {
      productId: product.id,
      productCode: product.code,
      slug: product.slug,
      name: product.name,
      color: selectedColor.name,
      size: selectedSize,
      price: product.price,
      image,
      quantity,
    }
  }

  function handleAddToCart() {
    if (!isSelectionInStock) return
    addItem(buildCartLine())
    setAddedFeedback(true)
    showToast({
      title: "Added to cart",
      description: `${product.name} (${selectedColor.name}, ${selectedSize}) × ${quantity}`,
      actionLabel: "View cart",
      actionHref: "/cart",
    })
  }

  function handleOrderNow() {
    if (!isSelectionInStock) return
    addItem(buildCartLine())
    router.push("/checkout")
  }

  return (
    <div className="relative">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
        <Link
          href="/#products"
          className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-muted-foreground transition-colors hover:text-brand"
        >
          <ArrowLeft className="size-4" />
          <span>Back to all socks</span>
        </Link>

        <div className="mt-4 grid grid-cols-1 gap-8 md:grid-cols-12 lg:gap-12">
          <div className="md:col-span-7">
            <ProductGallery
              images={selectedColor.images}
              productName={product.name}
              colorName={selectedColor.name}
              inStock={selectedColor.inStock}
            />
          </div>

          <div className="flex flex-col gap-6 md:col-span-5">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-block rounded-full bg-brand-soft px-3 py-1 text-xs font-bold tracking-wider text-brand uppercase">
                  {product.brand}
                </span>
                <span className="inline-block rounded-full bg-muted px-3 py-1 text-xs font-semibold text-ink">
                  {product.category}
                </span>
                <ProductCode code={product.code} />
                {isProductOutOfStock && (
                  <span className="inline-block rounded-full bg-ink px-3 py-1 text-xs font-bold tracking-wide text-white">
                    Stock Out
                  </span>
                )}
              </div>
              <h1 className="mt-2.5 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                {product.name}
              </h1>
              <p className="mt-2">
                <Price amount={product.price} className="text-3xl" />
              </p>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {product.shortDescription}
              </p>
            </div>

            <ProductStockInfo
              colors={product.colors}
              selectedColorName={selectedColor.name}
              onSelectColor={(color) => {
                setSelectedColor(color)
                setAddedFeedback(false)
              }}
              sizes={product.sizes}
              selectedSize={selectedSize}
              onSelectSize={(size) => {
                setSelectedSize(size)
                setAddedFeedback(false)
              }}
            />

            {isSelectionInStock ? (
              <div className="space-y-4">
                <div>
                  <span className="block text-sm font-semibold text-ink">
                    Quantity
                  </span>
                  <div className="mt-2 inline-flex items-center rounded-xl border border-border bg-white">
                    <button
                      type="button"
                      disabled={quantity <= 1}
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      aria-label="Decrease quantity"
                      className="inline-flex size-11 items-center justify-center rounded-l-xl text-ink transition-colors hover:bg-muted disabled:opacity-40"
                    >
                      <Minus className="size-4" aria-hidden="true" />
                    </button>
                    <span className="min-w-10 text-center text-sm font-bold tabular-nums text-ink">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      disabled={quantity >= MAX_QUANTITY}
                      onClick={() =>
                        setQuantity((q) => Math.min(MAX_QUANTITY, q + 1))
                      }
                      aria-label="Increase quantity"
                      className="inline-flex size-11 items-center justify-center rounded-r-xl text-ink transition-colors hover:bg-muted disabled:opacity-40"
                    >
                      <Plus className="size-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                <div className="hidden gap-3 pt-1 md:grid md:grid-cols-2">
                  <button
                    type="button"
                    onClick={handleOrderNow}
                    className="inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-xl bg-brand px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
                  >
                    Order now
                  </button>
                  <button
                    type="button"
                    onClick={handleAddToCart}
                    className="inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-xl border border-border bg-white px-5 py-3 text-sm font-semibold text-ink transition-colors hover:border-brand hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
                  >
                    <ShoppingBag className="size-4" aria-hidden="true" />
                    <span>Add to cart</span>
                  </button>
                </div>

                {addedFeedback && (
                  <div
                    role="status"
                    className="flex items-center justify-between gap-3 rounded-xl border border-border bg-[#FAFAFB] px-4 py-2.5 text-sm"
                  >
                    <span className="inline-flex items-center gap-1.5 font-semibold text-ink">
                      <Check className="size-4 text-brand" aria-hidden="true" />
                      <span>Added to cart</span>
                    </span>
                    <Link
                      href="/cart"
                      className="font-semibold text-brand underline-offset-4 hover:underline"
                    >
                      View cart
                    </Link>
                  </div>
                )}
              </div>
            ) : (
              <div className="hidden pt-1 md:block">
                <a
                  href={restockHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-brand px-6 py-3 text-base font-semibold text-white transition-colors hover:bg-brand-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
                >
                  <MessageCircle className="size-5" />
                  <span>Ask about restock</span>
                </a>
              </div>
            )}
          </div>
        </div>

        <div className="mt-12">
          <ProductTabs product={product} />
        </div>

        {relatedSection ??
          (relatedProducts ? (
            <RelatedProducts products={relatedProducts} />
          ) : null)}
      </div>

      {/* Mobile sticky bottom bar — sticky inside main so it never covers the Footer */}
      <div className="sticky bottom-0 z-30 border-t border-border bg-white/95 px-4 py-3 backdrop-blur md:hidden">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2.5">
          <div className="shrink-0">
            <span className="font-secondary block text-xs font-normal text-muted-foreground">
              Price
            </span>
            <Price amount={product.price} className="text-lg" />
          </div>

          {isSelectionInStock ? (
            <div className="flex flex-1 items-center justify-end gap-2">
              <button
                type="button"
                onClick={handleAddToCart}
                className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border border-border bg-white px-3.5 py-2.5 text-xs font-semibold text-ink transition-colors hover:border-brand hover:text-brand"
              >
                <ShoppingBag className="size-4" aria-hidden="true" />
                <span>Add to cart</span>
              </button>
              <button
                type="button"
                onClick={handleOrderNow}
                className="inline-flex min-h-11 flex-1 items-center justify-center rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-dark"
              >
                Order now
              </button>
            </div>
          ) : (
            <a
              href={restockHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-brand px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
            >
              <MessageCircle className="size-4" />
              <span>Ask about restock</span>
            </a>
          )}
        </div>
      </div>
    </div>
  )
}
