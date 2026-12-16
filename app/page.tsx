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

// Home page: fetches products from the API with 60s ISR revalidation
export const revalidate = 60

export default async function Page() {
  let products: Product[] = []
  let loadError = false

  try {
    products = await getProducts()
  } catch {
    loadError = true
  }

  return (
    <>
      <Carousel />
      {loadError ? (
        <section
          id="products"
          className="mx-auto max-w-7xl scroll-mt-24 px-4 py-12 sm:px-6 lg:px-8"
        >
          <div className="rounded-2xl border border-border bg-[#FAFAFB] p-8 text-center">
            <p className="text-sm font-semibold text-ink">
              Products could not be loaded, please refresh
            </p>
          </div>
        </section>
      ) : (
        <Suspense fallback={<ProductsFallback products={products} />}>
          <Category products={products} />
        </Suspense>
      )}
      <HowToOrder />
    </>
  )
}
