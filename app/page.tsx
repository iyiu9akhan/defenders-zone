import { Suspense } from "react"
import Carousel from "@/components/carousel/Carousel"
import Category from "@/components/category/Category"
import { HowToOrder } from "@/components/home/HowToOrder"
import { ProductGrid } from "@/components/product/ProductGrid"
import { products } from "@/data/products"

function ProductsFallback() {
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

export default function Page() {
  return (
    <>
      <Carousel />
      <Suspense fallback={<ProductsFallback />}>
        <Category />
      </Suspense>
      <HowToOrder />
    </>
  )
}
