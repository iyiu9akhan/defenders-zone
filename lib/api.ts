import type {
  CreateOrderPayload,
  CreateOrderResult,
  Product,
} from "@/types"

// Base URL for the standalone Express + MongoDB backend API
export const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "https://defenders-zone-server.vercel.app"

const RETRY_DELAYS_MS = [500, 1000]

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

// Fetch with timeout and short exponential backoff on network errors, timeouts, and 5xx
async function fetchWithRetry(
  url: string,
  init?: RequestInit,
  { retries = 2, timeoutMs = 8000 }: { retries?: number; timeoutMs?: number } = {}
): Promise<Response> {
  let lastError: unknown

  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const res = await fetch(url, {
        ...init,
        signal: AbortSignal.timeout(timeoutMs),
      })

      if (res.status >= 500 && attempt < retries) {
        await sleep(RETRY_DELAYS_MS[attempt] ?? 1000)
        continue
      }

      return res
    } catch (error) {
      lastError = error
      if (attempt < retries) {
        await sleep(RETRY_DELAYS_MS[attempt] ?? 1000)
        continue
      }
    }
  }

  throw lastError instanceof Error
    ? lastError
    : new Error(`Request failed after ${retries + 1} attempts`)
}

// Fetch all products from the database with short revalidation caching
export async function getProducts(): Promise<Product[]> {
  const res = await fetchWithRetry(`${API_URL}/products`, {
    next: { revalidate: 60 },
  })
  if (!res.ok) {
    throw new Error(`Failed to fetch products (${res.status})`)
  }
  return res.json()
}

// Fetch a single product by slug; returns null on 404 so the caller can show notFound()
export async function getProductBySlug(slug: string): Promise<Product | null> {
  const res = await fetchWithRetry(
    `${API_URL}/products/slug/${encodeURIComponent(slug)}`,
    { next: { revalidate: 60 } }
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
