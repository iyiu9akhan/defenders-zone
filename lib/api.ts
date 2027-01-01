import type {
  CreateOrderPayload,
  CreateOrderResult,
  Order,
  Product,
} from "@/types"

// Base URL for the standalone Express + MongoDB backend API
const FALLBACK_API_URL = "https://defenders-zone-server.vercel.app"

export const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || FALLBACK_API_URL
).replace(/\/+$/, "")

// Never ship a production bundle that points at a developer machine
if (
  process.env.NODE_ENV === "production" &&
  /localhost|127\.0\.0\.1/.test(API_URL)
) {
  throw new Error(
    `NEXT_PUBLIC_API_URL points at a loopback address in a production build: ${API_URL}`
  )
}

// The deployed site is served from the same Cloudflare Worker that proxies
// /api/* (worker/index.ts), so production checkout uses same-origin URLs and
// avoids the CORS preflight that in-app WebViews drop. Local development talks
// to the Express server directly.
const API_PROXY_BASE = "/api"
const API_PROXY_DISABLED = process.env.NEXT_PUBLIC_API_PROXY === "off"
// Local, LAN and loopback APIs are only used in development, where there is
// no Cloudflare Worker to proxy through.
const API_IS_LOCAL_DEV =
  /^https?:\/\/(localhost|127\.0\.0\.1|10\.\d|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/i.test(
    API_URL
  )

function shouldUseApiProxy(): boolean {
  return (
    !API_PROXY_DISABLED && !API_IS_LOCAL_DEV && typeof window !== "undefined"
  )
}

export function getOrdersEndpoint(): string {
  return shouldUseApiProxy() ? `${API_PROXY_BASE}/orders` : `${API_URL}/orders`
}

export function getCheckoutTelemetryEndpoint(): string {
  return shouldUseApiProxy()
    ? `${API_PROXY_BASE}/telemetry/checkout-error`
    : `${API_URL}/telemetry/checkout-error`
}

const RETRY_DELAYS_MS = [500, 1000]

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

// Fetch with timeout and short exponential backoff on network errors, timeouts, and 5xx
export async function fetchWithRetry(
  url: string,
  init?: RequestInit,
  {
    retries = 2,
    timeoutMs = 8000,
  }: { retries?: number; timeoutMs?: number } = {}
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

// Fetch all products from the database
export async function getProducts(): Promise<Product[]> {
  const res = await fetchWithRetry(`${API_URL}/products`)
  if (!res.ok) {
    throw new Error(`Failed to fetch products (${res.status})`)
  }
  return res.json()
}

// Fetch a single product by slug; returns null on 404 so the caller can show notFound()
export async function getProductBySlug(slug: string): Promise<Product | null> {
  const res = await fetchWithRetry(
    `${API_URL}/products/slug/${encodeURIComponent(slug)}`
  )
  if (res.status === 404) {
    return null
  }
  if (!res.ok) {
    throw new Error(`Failed to fetch product "${slug}" (${res.status})`)
  }
  return res.json()
}

// Orders are a POST, so retries are deliberately stricter than GET retries:
// a request is only retried while no server orderId has been confirmed.
const ORDER_IDEMPOTENCY_KEY = "idempotency-key"
const ORDER_TIMEOUT_MS = 22_000

// Safe idempotency key generator that works in all environments including
// Facebook WebViews where crypto.randomUUID() may not be available.
function generateIdempotencyKey(): string {
  // Priority 1: native crypto.randomUUID (modern browsers, Node 15+)
  try {
    const key = (crypto as { randomUUID: () => string }).randomUUID()
    if (typeof key === "string" && key.length > 0) return key
  } catch {
    // fall through
  }

  // Priority 2: crypto.getRandomValues (some browsers, including older WebViews)
  try {
    const uuid = new Uint8Array(16)
    ;(crypto as { getRandomValues: (arr: Uint8Array) => Uint8Array }).getRandomValues(uuid)
    const hex: string[] = []
    for (let i = 0; i < 16; i++) {
      hex.push(uuid[i].toString(16).padStart(2, "0"))
    }
    const uuidHex = hex.join("")
    // Format as RFC 4122 v4 UUID: xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx
    // where y = 8, 9, A, or B (we pick 8)
    const formatted =
      uuidHex.slice(0, 8) +
      "-" +
      uuidHex.slice(8, 12) +
      "-4" +
      uuidHex.slice(12, 16) +
      "-8" +
      uuidHex.slice(16)
    return formatted
  } catch {
    // fall through
  }

  // Priority 3: Math.random fallback (last resort, not cryptographically safe)
  const ts = Date.now().toString(36)
  const rand = Math.random().toString(36).substr(2)
  return `dz-${ts}-${rand}`
}
const ORDER_RETRY_DELAYS_MS = [700]

type OrderApiResponse =
  { ok: true; order: Order } | { ok: false; message?: string; field?: string }

interface CreateOrderOptions {
  timeoutMs?: number
  retries?: number
}

function hasOrderId(data: OrderApiResponse | null): data is {
  ok: true
  order: Order
} {
  return Boolean(
    data &&
    data.ok &&
    data.order &&
    typeof data.order.orderId === "string" &&
    data.order.orderId.length > 0
  )
}

function isJsonResponse(res: Response): boolean {
  return (res.headers.get("content-type") ?? "").toLowerCase().includes("json")
}

// Submit a customer order to the backend; server recalculates prices and returns the saved order.
// Each attempt gets its own AbortController timeout. Retries are bounded and stop the moment an
// orderId is confirmed, so a successful order is never sent twice. An idempotency key is
// generated per checkout attempt and reused on retries so the same order is never
// double-submitted even if the client retries after a timeout.
export async function createOrder(
  payload: CreateOrderPayload,
  { timeoutMs = ORDER_TIMEOUT_MS, retries = 1 }: CreateOrderOptions = {}
): Promise<CreateOrderResult> {
  const startedAt = Date.now()
  let attempts = 0
  let endpoint = getOrdersEndpoint()
  // Only a proxy response that clearly did not reach the API (static 404/405
  // HTML) may fall back to the direct URL, so an order can never be sent twice.
  let canFallbackToDirect = endpoint === `${API_PROXY_BASE}/orders`

  // Generate a per-checkout-idempotency key; reuse on retries so the same order
  // is never double-submitted even if the client retries after a timeout.
  // Use the safe helper so Facebook WebViews without crypto.randomUUID() still work.
  const idempotencyKey = generateIdempotencyKey()

  for (let attempt = 0; attempt <= retries; attempt++) {
    attempts = attempt + 1
    const controller = new AbortController()
    let timedOut = false
    const timeoutId = setTimeout(() => {
      timedOut = true
      controller.abort()
    }, timeoutMs)

    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          [ORDER_IDEMPOTENCY_KEY]: idempotencyKey,
        },
        body: JSON.stringify({
          ...payload,
          idempotencyKey,
        }),
        mode: "cors",
        credentials: "omit",
        cache: "no-store",
        signal: controller.signal,
      })

      const data = (await res
        .json()
        .catch(() => null)) as OrderApiResponse | null

      // A confirmed orderId is final: return immediately and never retry it.
      if (res.ok && hasOrderId(data)) {
        return { ok: true, order: data.order }
      }

      const message =
        data && !data.ok && data.message
          ? data.message
          : `Could not place order (${res.status}). Please try again.`

      // If the /api proxy is not deployed on this host, the static site
      // answers with an HTML 404/405. Nothing reached the API, so it is safe
      // to try the direct server URL once. JSON 404/405 responses may come
      // from the API itself and are never retried directly.
      if (
        canFallbackToDirect &&
        !res.ok &&
        (res.status === 404 || res.status === 405) &&
        !isJsonResponse(res)
      ) {
        canFallbackToDirect = false
        endpoint = `${API_URL}/orders`
        if (attempt < retries) {
          continue
        }
      }

      // Retry only 5xx responses, and only before any orderId was confirmed.
      if (res.status >= 500 && attempt < retries) {
        await sleep(ORDER_RETRY_DELAYS_MS[attempt] ?? 1000)
        continue
      }

      if (res.ok) {
        // 2xx without an orderId is ambiguous: do not auto-retry, ask the customer to recover.
        return {
          ok: false,
          message:
            "We could not confirm your order. Please retry or order via WhatsApp before trying again.",
          kind: "server",
          status: res.status,
          attempts,
          durationMs: Date.now() - startedAt,
        }
      }

      return {
        ok: false,
        message,
        kind: res.status >= 500 ? "server" : "validation",
        status: res.status,
        field: data && !data.ok ? data.field : undefined,
        attempts,
        durationMs: Date.now() - startedAt,
      }
    } catch {
      // Network failure or timeout: retry only while no orderId was confirmed.
      if (attempt < retries) {
        await sleep(ORDER_RETRY_DELAYS_MS[attempt] ?? 1000)
        continue
      }

      return {
        ok: false,
        message: timedOut
          ? "The order request timed out. Check your connection and try again."
          : "Network error while placing your order. Check your connection and try again.",
        kind: timedOut ? "timeout" : "network",
        attempts,
        durationMs: Date.now() - startedAt,
      }
    } finally {
      clearTimeout(timeoutId)
    }
  }

  // The loop always returns, but keep TypeScript satisfied.
  return {
    ok: false,
    message: "Network error while placing your order. Please try again.",
    kind: "network",
    attempts,
    durationMs: Date.now() - startedAt,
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
