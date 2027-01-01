"use client"

import {
  ExternalLink,
  Loader2,
  MessageCircle,
  RefreshCw,
  WifiOff,
} from "lucide-react"

interface OrderRecoveryCardProps {
  message: string
  isRetrying: boolean
  whatsAppHref: string
  externalBrowserHref: string | null
  inAppBrowserName: string | null
  onRetry: () => void
}

const secondaryButtonClass =
  "inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border border-border bg-white px-4 py-2.5 text-sm font-semibold text-ink transition-colors hover:border-ink/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"

// Shown when POST /orders could not be confirmed because of the network,
// a timeout or a WebView failure. The cart is never cleared on this path.
export function OrderRecoveryCard({
  message,
  isRetrying,
  whatsAppHref,
  externalBrowserHref,
  inAppBrowserName,
  onRetry,
}: OrderRecoveryCardProps) {
  return (
    <section
      role="alert"
      aria-live="assertive"
      className="mt-5 rounded-2xl border border-brand/25 bg-brand-soft p-4 sm:p-5"
    >
      <div className="flex items-start gap-3">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-white text-brand">
          <WifiOff className="size-5" aria-hidden="true" />
        </div>
        <div className="min-w-0">
          <h2 className="text-base font-bold text-ink">
            Order not confirmed yet
          </h2>
          <p className="mt-1 font-secondary text-sm text-ink/80">{message}</p>
          <p className="mt-1 font-secondary text-xs text-muted-foreground">
            Your cart is safe. Retrying is safe and will not create a duplicate
            order. If you already received an Order ID, please continue shopping
            instead. A timed-out request may still have reached us, so mention
            it on WhatsApp only if you are sure the order did not go through.
          </p>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
        <button
          type="button"
          onClick={onRetry}
          disabled={isRetrying}
          className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-dark focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isRetrying ? (
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          ) : (
            <RefreshCw className="size-4" aria-hidden="true" />
          )}
          {isRetrying ? "Retrying..." : "Retry order"}
        </button>

        <a
          href={whatsAppHref}
          target="_blank"
          rel="noopener noreferrer"
          className={secondaryButtonClass}
        >
          <MessageCircle className="size-4 text-brand" aria-hidden="true" />
          Order via WhatsApp
        </a>

        {externalBrowserHref && (
          <a
            href={externalBrowserHref}
            className={`${secondaryButtonClass} sm:col-span-2`}
          >
            <ExternalLink className="size-4" aria-hidden="true" />
            Open in Chrome / Safari
          </a>
        )}
      </div>

      {inAppBrowserName && (
        <p className="mt-3 font-secondary text-xs leading-relaxed text-muted-foreground">
          You are using the {inAppBrowserName} in-app browser. If the button
          above does not open your normal browser, tap the menu (⋮ or ⋯) and
          choose &quot;Open in browser&quot;. Your cart is saved on this device,
          so the checkout page will still have your items.
        </p>
      )}
    </section>
  )
}
