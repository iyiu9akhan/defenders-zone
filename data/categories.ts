import { products } from "@/data/products"
import type { CategoryItem } from "@/types"

export const categories: CategoryItem[] = [
  {
    slug: "Short",
    name: "Short",
    description:
      "Short ribbed ankle socks with mesh ventilation and cushioned heel and toe.",
  },
  {
    slug: "Semi Long",
    name: "Semi Long",
    description:
      "Semi-long crew socks covering the ankle and lower calf.",
  },
  {
    slug: "Long",
    name: "Long",
    description: "Full-length ribbed socks for extended coverage.",
  },
]

export function getActiveCategories(): CategoryItem[] {
  return categories.filter((cat) =>
    products.some((product) => product.category === cat.slug)
  )
}
