import Link from "next/link"
import { formatPrice } from "@/lib/format"
import type { Product } from "@/types"

interface ProductCardProps {
  product: Product
}

export function ProductCard({ product }: ProductCardProps) {
  const primaryImage = product.colors[0]?.images[0] ?? "/demo/banner-1.svg"

  return (
    <Link
      href={`/products/${product.slug}`}
      className="group flex flex-col rounded-2xl border border-transparent bg-white p-2.5 transition-all hover:border-border hover:shadow-sm"
    >
      <div className="relative aspect-square overflow-hidden rounded-2xl bg-[#F4F4F6]">
        <img
          src={primaryImage}
          alt={product.name}
          className="size-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
      </div>

      <div className="flex flex-1 flex-col justify-between px-1 pt-3 pb-1">
        <div>
          <h3 className="text-sm font-bold text-ink transition-colors group-hover:text-brand sm:text-base">
            {product.name}
          </h3>
          <p className="mt-1 text-sm font-bold text-ink sm:text-base">
            {formatPrice(product.price)}
          </p>
        </div>

        <div className="mt-2.5 flex items-center gap-1.5" aria-label="Available colors">
          {product.colors.map((color) => (
            <span
              key={color.name}
              title={color.name}
              className="size-3.5 rounded-full border border-black/15"
              style={{ backgroundColor: color.hex }}
            />
          ))}
        </div>
      </div>
    </Link>
  )
}
