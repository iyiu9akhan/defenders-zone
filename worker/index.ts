// Same-origin proxy for the two checkout endpoints.
//
// The site is a static export served by Cloudflare Workers static assets, so
// there is no Next.js server to host route handlers. This Worker runs only for
// /api/* (see assets.run_worker_first in wrangler.jsonc) and forwards to the
// Express API. Keeping the request same-origin avoids the CORS preflight that
// Facebook / Instagram in-app WebViews drop before the POST is ever sent.

interface Env {
  SERVER_URL?: string
}

const ORDER_PATH = "/api/orders"
const TELEMETRY_PATH = "/api/telemetry/checkout-error"

const ORDER_UPSTREAM_PATH = "/orders"
const TELEMETRY_UPSTREAM_PATH = "/telemetry/checkout-error"

// Orders and telemetry payloads are tiny; reject anything unreasonable.
const MAX_BODY_BYTES = 32 * 1024
const UPSTREAM_TIMEOUT_MS = 20_000
const DEFAULT_SERVER_URL = "https://defenders-zone-server.vercel.app"

const JSON_HEADERS = {
  "content-type": "application/json; charset=utf-8",
  "cache-control": "no-store",
} as const

function json(
  status: number,
  body: unknown,
  extraHeaders?: Record<string, string>
) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...JSON_HEADERS, ...extraHeaders },
  })
}

// Treat "/api/orders/" and "/api/orders" the same.
function normalizePath(pathname: string): string {
  const trimmed = pathname.replace(/\/+$/, "")
  return trimmed || "/"
}

function getUpstreamPath(pathname: string): string | null {
  if (pathname === ORDER_PATH) return ORDER_UPSTREAM_PATH
  if (pathname === TELEMETRY_PATH) return TELEMETRY_UPSTREAM_PATH
  return null
}

const worker = {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url)
    const pathname = normalizePath(url.pathname)
    const upstreamPath = getUpstreamPath(pathname)

    if (!upstreamPath) {
      return json(404, { ok: false, message: "Not found" })
    }

    if (request.method !== "POST") {
      return json(
        405,
        { ok: false, message: "Method not allowed" },
        { allow: "POST" }
      )
    }

    const serverUrl = (env.SERVER_URL?.trim() || DEFAULT_SERVER_URL).replace(
      /\/+$/,
      ""
    )

    const contentLength = Number(request.headers.get("content-length") ?? "")
    if (Number.isFinite(contentLength) && contentLength > MAX_BODY_BYTES) {
      return json(413, { ok: false, message: "Payload too large" })
    }

    let body: string
    try {
      body = await request.text()
    } catch {
      return json(400, { ok: false, message: "Invalid request body" })
    }

    if (new TextEncoder().encode(body).byteLength > MAX_BODY_BYTES) {
      return json(413, { ok: false, message: "Payload too large" })
    }

    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), UPSTREAM_TIMEOUT_MS)

    try {
      const upstream = await fetch(`${serverUrl}${upstreamPath}`, {
        method: "POST",
        headers: {
          "content-type": "application/json",
          accept: "application/json",
          // Identify the proxy. The browser Origin, cookies and any
          // authorization headers are deliberately not forwarded.
          "user-agent": "defenders-zone-web-proxy",
        },
        body,
        redirect: "manual",
        signal: controller.signal,
      })

      const upstreamBody = await upstream.text()
      const isNullBodyStatus =
        upstream.status === 204 ||
        upstream.status === 205 ||
        upstream.status === 304

      const responseHeaders: Record<string, string> = {
        "content-type":
          upstream.headers.get("content-type") ??
          "application/json; charset=utf-8",
        "cache-control": "no-store",
      }
      const retryAfter = upstream.headers.get("retry-after")
      if (retryAfter) {
        responseHeaders["retry-after"] = retryAfter
      }

      return new Response(isNullBodyStatus ? null : upstreamBody, {
        status: upstream.status,
        headers: responseHeaders,
      })
    } catch {
      const timedOut = controller.signal.aborted
      return json(timedOut ? 504 : 502, {
        ok: false,
        message: timedOut
          ? "The order server took too long to respond. Please retry."
          : "Could not reach the order server. Please retry.",
      })
    } finally {
      clearTimeout(timeoutId)
    }
  },
}

export default worker
