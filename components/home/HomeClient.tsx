"use client"

import * as React from "react"
import { Suspense } from "react"
import Carousel from "@/components/carousel/Carousel"
import Category from "@/components/category/Category"
import { HowToOrder } from "@/components/home/HowToOrder"
import { ProductGrid } from "@/components/product/ProductGrid"
import { getProducts } from "@/lib/api"
import type { Product } from "@/types"

// Fallback grid rendered while Category reads URL search params
function ProductsFallback({ products }: { products: Product[] }) {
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

interface HomeClientProps {
  initialProducts: Product[]
}

// Renders build-time products immediately and refreshes from the API after mount
export function HomeClient({ initialProducts }: HomeClientProps) {
  const [products, setProducts] = React.useState<Product[]>(initialProducts)

  React.useEffect(() => {
    let cancelled = false

    getProducts()
      .then((fresh) => {
        if (!cancelled) {
          setProducts(fresh)
        }
      })
      .catch(() => {
        // Silently keep build-time products if client refresh fails
      })

    return () => {
      cancelled = true
    }
  }, [])

  return (
    <>
      <Carousel />
      <Suspense fallback={<ProductsFallback products={products} />}>
        <Category products={products} />
      </Suspense>
      <HowToOrder />
    </>
  )
}
