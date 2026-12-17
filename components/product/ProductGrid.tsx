import { ProductCard } from "@/components/product/ProductCard"
import type { Product } from "@/types"

interface ProductGridProps {
  products: Product[]
}

export function ProductGrid({ products }: ProductGridProps) {
  if (products.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-border py-12 text-center">
        <p className="text-sm font-medium text-muted-foreground">
          No socks found in this category.
        </p>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-2 gap-3.5 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
      {products.map((product, index) => (
        <ProductCard key={product.id} product={product} eager={index < 3} />
      ))}
    </div>
  )
}
