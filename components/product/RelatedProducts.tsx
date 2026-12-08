import { ProductGrid } from "@/components/product/ProductGrid"
import type { Product } from "@/types"

interface RelatedProductsProps {
  products: Product[]
}

export function RelatedProducts({ products }: RelatedProductsProps) {
  if (products.length === 0) return null

  return (
    <section className="mt-14 border-t border-border pt-10">
      <h2 className="text-xl font-bold tracking-tight text-ink sm:text-2xl">
        You may also like
      </h2>
      <div className="mt-6">
        <ProductGrid products={products} />
      </div>
    </section>
  )
}
