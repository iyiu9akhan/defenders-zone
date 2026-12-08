"use client"

import * as React from "react"
import Link from "next/link"
import { ArrowLeft, MessageCircle } from "lucide-react"
import { ProductGallery } from "@/components/product/ProductGallery"
import { ProductStockInfo } from "@/components/product/ProductStockInfo"
import { ProductTabs } from "@/components/product/ProductTabs"
import { RelatedProducts } from "@/components/product/RelatedProducts"
import { siteConfig } from "@/config/site"
import { formatPrice } from "@/lib/format"
import {
  buildProductOrderMessage,
  buildRestockInquiryMessage,
  getWhatsAppUrl,
} from "@/lib/whatsapp"
import type { Product } from "@/types"

interface ProductDetailsProps {
  product: Product
  relatedProducts: Product[]
}

function subscribeLocation(callback: () => void) {
  window.addEventListener("popstate", callback)
  return () => window.removeEventListener("popstate", callback)
}

export function ProductDetails({
  product,
  relatedProducts,
}: ProductDetailsProps) {
  const defaultColor =
    product.colors.find((c) => c.inStock) ??
    product.colors[0]
  const [selectedColor, setSelectedColor] = React.useState(defaultColor)

  const fallbackUrl = `${siteConfig.siteUrl}/products/${product.slug}`
  const productUrl = React.useSyncExternalStore(
    subscribeLocation,
    () => window.location.href,
    () => fallbackUrl
  )

  const hasColorInStock = product.colors.some((c) => c.inStock)
  const hasSizeInStock = product.sizes.some((s) => s.inStock)
  const isOutOfStock = !hasColorInStock || !hasSizeInStock

  const buttonLabel = isOutOfStock ? "Ask about restock" : "Order on WhatsApp"
  const message = isOutOfStock
    ? buildRestockInquiryMessage(product, productUrl)
    : buildProductOrderMessage(product, productUrl)
  const whatsappHref = getWhatsAppUrl(message)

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
              key={selectedColor.name}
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
                <span className="text-xs font-semibold text-muted-foreground">
                  Code: {product.code}
                </span>
                {product.packSize && (
                  <span className="inline-block rounded-full border border-border px-2.5 py-0.5 text-xs font-semibold text-ink">
                    Pack of {product.packSize}
                  </span>
                )}
                {isOutOfStock && (
                  <span className="inline-block rounded-full bg-ink px-3 py-1 text-xs font-bold tracking-wide text-white">
                    Stock Out
                  </span>
                )}
              </div>
              <h1 className="mt-2.5 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                {product.name}
              </h1>
              <p className="mt-2 text-2xl font-bold text-ink">
                {formatPrice(product.price)}
              </p>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {product.shortDescription}
              </p>
            </div>

            <ProductStockInfo
              colors={product.colors}
              selectedColorName={selectedColor.name}
              onSelectColor={setSelectedColor}
              sizes={product.sizes}
            />

            <div className="hidden pt-1 md:block">
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-brand px-6 py-3 text-base font-semibold text-white transition-colors hover:bg-brand-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
              >
                <MessageCircle className="size-5" />
                <span>{buttonLabel}</span>
              </a>
            </div>
          </div>
        </div>

        <div className="mt-12">
          <ProductTabs product={product} />
        </div>

        <RelatedProducts products={relatedProducts} />
      </div>

      {/* Mobile sticky bottom bar — sticky inside main so it never covers the Footer */}
      <div className="sticky bottom-0 z-30 border-t border-border bg-white/95 px-4 py-3 backdrop-blur md:hidden">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
          <div>
            <span className="block text-xs text-muted-foreground">Price</span>
            <span className="text-lg font-bold text-ink">
              {formatPrice(product.price)}
            </span>
          </div>
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-brand px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
          >
            <MessageCircle className="size-4" />
            <span>{buttonLabel}</span>
          </a>
        </div>
      </div>
    </div>
  )
}
