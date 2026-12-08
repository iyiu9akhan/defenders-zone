import type { Product } from "@/types"

export const products: Product[] = [
  {
    id: "dz-1001",
    code: "DZ-1001",
    slug: "redtape-short-socks",
    name: "Redtape Short Socks",
    brand: "Redtape",
    category: "Short",
    price: 333, // TODO: owner to confirm real price
    packSize: 3, // TODO: owner to confirm whether sold as a pack
    shortDescription:
      "Short ribbed ankle socks with mesh ventilation and cushioned heel and toe.",
    description:
      "Redtape Short Socks feature a ribbed cuff that stays in place, breathable mesh ventilation zones across the top of the foot, a cushioned heel and toe, and the Redtape wing logo on the cuff.",
    features: [
      "Ribbed cuff that stays up",
      "Mesh ventilation zones on the top of the foot",
      "Cushioned heel and toe for everyday comfort",
    ],
    fabric: "Cotton blend with elastane", // TODO: owner to confirm exact fabric
    care: "Machine wash cold. Tumble dry low.", // TODO: confirm from label
    colors: [
      {
        name: "White",
        hex: "#FFFFFF",
        inStock: true,
        images: [1, 2, 3, 4, 5].map((n) => `/products/dz-1001/white-${n}.jpg`),
      },
      { name: "Black", hex: "#17171A", inStock: false, images: [] },
      { name: "Blue", hex: "#1D4ED8", inStock: false, images: [] },
      { name: "Brown", hex: "#6B4423", inStock: false, images: [] },
    ],
    sizes: [{ label: "Short", inStock: true }],
  },
  {
    id: "dz-1002",
    code: "DZ-1002",
    slug: "redtape-semi-long-socks",
    name: "Redtape Semi Long Socks",
    brand: "Redtape",
    category: "Semi Long",
    price: 333, // TODO: owner to confirm real price
    packSize: 3, // TODO: owner to confirm whether sold as a pack
    shortDescription:
      "Semi-long mid-calf socks with a taller ribbed cuff, mesh ventilation, and cushioned heel and toe.",
    description:
      "Redtape Semi Long Socks feature a taller semi-long ribbed cuff for mid-calf coverage, breathable mesh ventilation zones across the top of the foot, a cushioned heel and toe, and the Redtape wing logo on the cuff.",
    features: [
      "Taller ribbed cuff for semi-long mid-calf coverage",
      "Mesh ventilation zones on the top of the foot",
      "Cushioned heel and toe for everyday comfort",
    ],
    fabric: "Cotton blend with elastane", // TODO: owner to confirm exact fabric
    care: "Machine wash cold. Tumble dry low.", // TODO: confirm from label
    colors: [
      {
        name: "White",
        hex: "#FFFFFF",
        inStock: true,
        images: [1, 2, 3, 4].map((n) => `/products/dz-1002/white-${n}.jpg`),
      },
      { name: "Black", hex: "#17171A", inStock: false, images: [] },
      { name: "Blue", hex: "#1D4ED8", inStock: false, images: [] },
      { name: "Brown", hex: "#6B4423", inStock: false, images: [] },
    ],
    sizes: [{ label: "Semi Long", inStock: true }],
  },
  {
    id: "dz-1003",
    code: "DZ-1003",
    slug: "nike-everyday-cushioned-crew-socks",
    name: "Nike Everyday Cushioned Crew Socks",
    brand: "Nike",
    category: "Semi Long",
    price: 999, // TODO: owner to confirm real price
    packSize: 6, // TODO: owner to confirm; Nike sells this as a 6-pair pack
    // styleCode: "SX7666-010"
    shortDescription:
      "Cushioned crew socks with a thick terry sole and supportive arch band.",
    description:
      "Nike Everyday Cushioned socks built for workouts and daily wear. The thick terry sole adds comfort for drills and lifts, and a ribbed arch band wraps the midfoot for a supportive feel.",
    features: [
      "Thick terry sole for comfort and impact absorption",
      "Ribbed arch band for a supportive feel",
      "Crew silhouette covering the ankle and lower calf",
    ],
    fabric: "67% Cotton, 30% Polyester, 2% Spandex, 1% Nylon",
    care: "Machine wash.",
    colors: [
      { name: "White", hex: "#FFFFFF", inStock: false, images: [] },
      {
        name: "Black",
        hex: "#17171A",
        inStock: true,
        images: [
          "/products/dz-1003/black-1.jpg",
          "/products/dz-1003/black-2.jpg",
        ],
      },
      { name: "Blue", hex: "#1D4ED8", inStock: false, images: [] },
      { name: "Brown", hex: "#6B4423", inStock: false, images: [] },
    ],
    sizes: [{ label: "Semi Long", inStock: true }],
  },
]

export function getProductBySlug(slug: string): Product | undefined {
  return products.find((p) => p.slug === slug)
}

export function getRelatedProducts(product: Product, limit = 4): Product[] {
  const sameCategory = products.filter(
    (p) => p.id !== product.id && p.category === product.category
  )
  const others = products.filter(
    (p) => p.id !== product.id && p.category !== product.category
  )
  return [...sameCategory, ...others].slice(0, limit)
}
