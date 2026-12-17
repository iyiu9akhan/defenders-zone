"use client"

import * as React from "react"
import { Suspense } from "react"
import Category from "@/components/category/Category"
import { ProductGrid } from "@/components/product/ProductGrid"
import { API_URL } from "@/lib/api"
import type { Product } from "@/types"

const MAX_RETRIES = 4
const RETRY_DELAY_MS = 2000
const REQUEST_TIMEOUT_MS = 8000

function ProductsLoadingSkeleton() {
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
        <div className="flex flex-wrap items-center gap-2">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="h-11 w-20 animate-pulse rounded-full bg-muted"
            />
          ))}
        </div>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3.5 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, index) => (
          <div
            key={index}
            className="flex flex-col rounded-2xl border border-transparent bg-white p-2.5"
          >
            <div className="aspect-square w-full animate-pulse rounded-2xl bg-muted" />
            <div className="mt-3 space-y-2 px-1">
              <div className="h-4 w-3/4 animate-pulse rounded bg-muted" />
              <div className="h-4 w-1/3 animate-pulse rounded bg-muted" />
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

function ProductsFallbackGrid({ products }: { products: Product[] }) {
  return (
    <section
      id="products"
      className="mx-auto max-w-7xl scroll-mt-24 px-4 py-10 sm:px-6 lg:px-8 lg:py-14"
    >
      <h2 className="text-xl font-bold tracking-tight text-ink sm:text-2xl">
        Shop by category
      </h2>
      <div className="mt-6">
        <ProductGrid products={products} />
      </div>
    </section>
  )
}

// Client-side fallback when the server fetch fails on cold start; auto-retries before showing error
export function ProductsClientFallback() {
  const [products, setProducts] = React.useState<Product[] | null>(null)
  const [failed, setFailed] = React.useState(false)
  const [attemptKey, setAttemptKey] = React.useState(0)

  React.useEffect(() => {
    let cancelled = false

    async function loadWithRetries() {
      setFailed(false)

      for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
        if (cancelled) return

        try {
          const res = await fetch(`${API_URL}/products`, {
            signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
          })
          if (res.ok) {
            const data = (await res.json()) as Product[]
            if (!cancelled) {
              setProducts(data)
            }
            return
          }
        } catch {
          // Network error or timeout; retry below if attempts remain
        }

        if (attempt < MAX_RETRIES && !cancelled) {
          await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS))
        }
      }

      if (!cancelled) {
        setFailed(true)
      }
    }

    void loadWithRetries()

    return () => {
      cancelled = true
    }
  }, [attemptKey])

  if (products) {
    return (
      <Suspense fallback={<ProductsFallbackGrid products={products} />}>
        <Category products={products} />
      </Suspense>
    )
  }

  if (failed) {
    return (
      <section
        id="products"
        className="mx-auto max-w-7xl scroll-mt-24 px-4 py-12 sm:px-6 lg:px-8"
      >
        <div className="rounded-2xl border border-border bg-[#FAFAFB] p-8 text-center">
          <p className="text-sm font-semibold text-ink">
            Products could not be loaded, please refresh
          </p>
          <button
            type="button"
            onClick={() => setAttemptKey((k) => k + 1)}
            className="mt-4 inline-flex min-h-11 cursor-pointer items-center justify-center rounded-xl bg-brand px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-dark"
          >
            Try again
          </button>
        </div>
      </section>
    )
  }

  return <ProductsLoadingSkeleton />
}
