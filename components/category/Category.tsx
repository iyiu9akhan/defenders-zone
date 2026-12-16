"use client"

import * as React from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { ProductGrid } from "@/components/product/ProductGrid"
import { getActiveCategories } from "@/data/categories"
import { cn } from "@/lib/utils"
import type { CategorySlug, Product } from "@/types"

interface CategoryProps {
  products: Product[]
}

// Category filter bar and product grid driven by URL search params
const Category = ({ products }: CategoryProps) => {
  const searchParams = useSearchParams()
  const router = useRouter()

  const activeCategories = React.useMemo(
    () => getActiveCategories(products),
    [products]
  )
  const validSlugs = React.useMemo(
    () => new Set<string>(activeCategories.map((c) => c.slug)),
    [activeCategories]
  )

  const rawCategory = searchParams.get("category")
  const activeCategory: "all" | CategorySlug =
    rawCategory && validSlugs.has(rawCategory)
      ? (rawCategory as CategorySlug)
      : "all"

  const filteredProducts = React.useMemo(() => {
    if (activeCategory === "all") return products
    return products.filter((p) => p.category === activeCategory)
  }, [activeCategory, products])

  function handleSelect(slug: "all" | CategorySlug) {
    if (slug === "all") {
      router.replace("/#products", { scroll: false })
    } else {
      router.replace(`/?category=${encodeURIComponent(slug)}#products`, {
        scroll: false,
      })
    }
  }

  return (
    <section
      id="products"
      className="mx-auto max-w-7xl scroll-mt-24 px-4 py-10 sm:px-6 lg:px-8 lg:py-14"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-ink sm:text-2xl">
            Shop by category
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Pick a style to filter our socks collection.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Filter socks by category"
          className="flex flex-wrap items-center gap-2"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeCategory === "all"}
            onClick={() => handleSelect("all")}
            className={cn(
              "inline-flex min-h-11 cursor-pointer items-center rounded-full border px-4 text-sm font-semibold transition-colors",
              activeCategory === "all"
                ? "border-brand bg-brand text-white"
                : "border-border bg-white text-ink hover:border-brand hover:text-brand"
            )}
          >
            All
          </button>
          {activeCategories.map((cat) => {
            const active = activeCategory === cat.slug
            return (
              <button
                key={cat.slug}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleSelect(cat.slug)}
                className={cn(
                  "inline-flex min-h-11 cursor-pointer items-center rounded-full border px-4 text-sm font-semibold transition-colors",
                  active
                    ? "border-brand bg-brand text-white"
                    : "border-border bg-white text-ink hover:border-brand hover:text-brand"
                )}
              >
                {cat.name}
              </button>
            )
          })}
        </div>
      </div>

      <div className="mt-6">
        <ProductGrid products={filteredProducts} />
      </div>
    </section>
  )
}

export default Category
