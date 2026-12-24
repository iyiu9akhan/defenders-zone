import { getCheckoutTelemetryEndpoint } from "@/lib/api"
import { isFacebookWebView, isInstagramWebView } from "@/lib/in-app-browser"
import type { CreateOrderErrorKind, DeliveryArea } from "@/types"

// Optional checkout error telemetry. The endpoint is proxied same-origin by
// worker/index.ts in production and sending is always opt-out.
const TELEMETRY_DISABLED = process.env.NEXT_PUBLIC_CHECKOUT_TELEMETRY === "off"

function getTelemetryUrl(): string {
  if (TELEMETRY_DISABLED) return ""
  const override = process.env.NEXT_PUBLIC_CHECKOUT_TELEMETRY_URL?.trim()
  return (override || getCheckoutTelemetryEndpoint()).replace(/\/+$/, "")
}

type CheckoutErrorStage = "submit_error" | "http_4xx" | "http_5xx" | "timeout"

// Only the fields the server's allowlist accepts are sent. There is no name,
// phone, address, note, cart content or raw server message in this report.
export interface CheckoutErrorReport {
  kind: CreateOrderErrorKind
  status?: number
  attempts: number
  durationMs: number
  deliveryArea?: DeliveryArea | null
}

function getStage(
  kind: CreateOrderErrorKind,
  status?: number
): CheckoutErrorStage {
  if (kind === "timeout") return "timeout"
  if (status !== undefined && status >= 500) return "http_5xx"
  if (status !== undefined && status >= 400) return "http_4xx"
  return "submit_error"
}

function getErrorName(kind: CreateOrderErrorKind): string {
  switch (kind) {
    case "timeout":
      return "TimeoutError"
    case "network":
      return "NetworkError"
    case "server":
      return "OrderServerError"
    case "validation":
      return "OrderValidationError"
  }
}

function getErrorMessage(
  kind: CreateOrderErrorKind,
  attempts: number,
  durationMs: number
): string {
  const base =
    kind === "timeout"
      ? "Order request timed out"
      : kind === "network"
        ? "Network error while submitting order"
        : kind === "server"
          ? "Order API returned an error"
          : "Order API rejected the checkout"
  return `${base} (attempts: ${attempts}, durationMs: ${Math.max(0, Math.round(durationMs))})`
}

// Fire-and-forget telemetry. Must never block, throw or change the checkout UI.
export function reportCheckoutError(report: CheckoutErrorReport): void {
  const telemetryUrl = getTelemetryUrl()
  if (!telemetryUrl) return

  try {
    const body = JSON.stringify({
      stage: getStage(report.kind, report.status),
      status: report.status,
      errorName: getErrorName(report.kind),
      errorMessage: getErrorMessage(
        report.kind,
        report.attempts,
        report.durationMs
      ),
      isFbWebView: isFacebookWebView(),
      isIgWebView: isInstagramWebView(),
      userAgentSnippet:
        typeof navigator === "undefined"
          ? undefined
          : navigator.userAgent.slice(0, 200),
      pathname:
        typeof window === "undefined" ? undefined : window.location.pathname,
      deliveryArea: report.deliveryArea ?? undefined,
    })

    if (typeof fetch === "function") {
      void fetch(telemetryUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body,
        keepalive: true,
        mode: "cors",
        credentials: "omit",
      }).catch(() => {
        // Telemetry failures are intentionally ignored.
      })
      return
    }

    if (
      typeof navigator !== "undefined" &&
      typeof navigator.sendBeacon === "function"
    ) {
      navigator.sendBeacon(
        telemetryUrl,
        new Blob([body], { type: "application/json" })
      )
    }
  } catch {
    // Telemetry must never break checkout.
  }
}
