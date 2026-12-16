import type {
  CreateOrderPayload,
  CreateOrderResult,
  Product,
} from "@/types"

// Base URL for the standalone Express + MongoDB backend API
export const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "https://defenders-zone-server.vercel.app"

// Fetch all products from the database at request time (no caching so DB edits appear immediately)
export async function getProducts(): Promise<Product[]> {
  const res = await fetch(`${API_URL}/products`, { cache: "no-store" })
  if (!res.ok) {
    throw new Error(`Failed to fetch products (${res.status})`)
  }
  return res.json()
}

// Fetch a single product by slug; returns null on 404 so the caller can show notFound()
export async function getProductBySlug(slug: string): Promise<Product | null> {
  const res = await fetch(
    `${API_URL}/products/slug/${encodeURIComponent(slug)}`,
    { cache: "no-store" }
  )
  if (res.status === 404) {
    return null
  }
  if (!res.ok) {
    throw new Error(`Failed to fetch product "${slug}" (${res.status})`)
  }
  return res.json()
}

// Submit a customer order to the backend; server recalculates prices and returns the saved order
export async function createOrder(
  payload: CreateOrderPayload
): Promise<CreateOrderResult> {
  try {
    const res = await fetch(`${API_URL}/orders`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    })

    const data = (await res.json().catch(() => null)) as
      | CreateOrderResult
      | null

    if (!res.ok || !data || !data.ok) {
      return {
        ok: false,
        message:
          data && !data.ok && data.message
            ? data.message
            : `Could not place order (${res.status}). Please try again.`,
      }
    }

    return data
  } catch {
    return {
      ok: false,
      message: "Network error while placing your order. Please try again.",
    }
  }
}

// Pick related products from the fetched list, prioritizing the same category
export function getRelatedProducts(
  product: Product,
  allProducts: Product[],
  limit = 4
): Product[] {
  const sameCategory = allProducts.filter(
    (p) => p.id !== product.id && p.category === product.category
  )
  const others = allProducts.filter(
    (p) => p.id !== product.id && p.category !== product.category
  )
  return [...sameCategory, ...others].slice(0, limit)
}
