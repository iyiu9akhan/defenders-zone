"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { CheckCircle2 } from "lucide-react"
import { Price } from "@/components/ui/Price"
import { getHomeDeliveryLabel } from "@/lib/delivery"
import type { Order } from "@/types"

const LAST_ORDER_STORAGE_KEY = "dz-last-order"

// In-memory flag set right before client-side redirect from CheckoutForm; resets on full page reload
let freshOrderNavigation = false

export function markFreshOrderNavigation() {
  freshOrderNavigation = true
}

// Reads the order receipt from sessionStorage on mount; clears and redirects home on reload or missing data
export function OrderSuccessView() {
  const router = useRouter()
  const [order, setOrder] = React.useState<Order | null>(null)

  React.useEffect(() => {
    const nav = performance.getEntriesByType("navigation")[0] as
      | PerformanceNavigationTiming
      | undefined

    if (!freshOrderNavigation && nav?.type === "reload") {
      try {
        window.sessionStorage.removeItem(LAST_ORDER_STORAGE_KEY)
      } catch {
        // Ignore storage errors
      }
      router.replace("/")
      return
    }

    const timer = window.setTimeout(() => {
      try {
        const raw = window.sessionStorage.getItem(LAST_ORDER_STORAGE_KEY)
        if (!raw) {
          router.replace("/")
          return
        }
        const parsed = JSON.parse(raw) as Order
        if (!parsed || !parsed.orderId) {
          router.replace("/")
          return
        }
        setOrder(parsed)
      } catch {
        router.replace("/")
      }
    }, 0)

    return () => window.clearTimeout(timer)
  }, [router])

  // Clear saved receipt when leaving via Continue shopping
  function handleContinueShopping() {
    freshOrderNavigation = false
    try {
      window.sessionStorage.removeItem(LAST_ORDER_STORAGE_KEY)
    } catch {
      // Ignore storage errors
    }
  }

  if (!order) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
        <div className="h-64 animate-pulse rounded-2xl bg-[#F4F4F6]" />
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6 lg:py-14">
      <div className="rounded-2xl border border-border bg-white p-6 sm:p-8">
        <div className="flex flex-col items-center text-center">
          <div className="flex size-14 items-center justify-center rounded-full bg-brand-soft text-brand">
            <CheckCircle2 className="size-8" aria-hidden="true" />
          </div>

          <h1 className="mt-4 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            Order placed
          </h1>
          <p className="mt-1.5 text-base font-semibold text-ink">
            Thank you, {order.customer.name}
          </p>

          <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-border bg-[#FAFAFB] px-4 py-1.5 text-xs">
            <span className="font-semibold tracking-wider text-muted-foreground uppercase">
              Order ID
            </span>
            <span aria-hidden="true" className="h-3 w-px bg-border" />
            <span className="font-bold tracking-wide text-ink">
              {order.orderId}
            </span>
          </div>

          <p className="font-secondary mt-3 text-sm text-muted-foreground">
            We will contact you soon to verify your order.
          </p>
        </div>

        <div className="mt-8 border-t border-border pt-6">
          <h2 className="text-sm font-bold tracking-wider text-ink uppercase">
            Items ordered
          </h2>
          <ul className="mt-3 divide-y divide-border">
            {order.items.map((item, idx) => (
              <li
                key={`${item.productId}-${item.color}-${item.size}-${idx}`}
                className="flex items-center justify-between gap-4 py-3 text-sm"
              >
                <div className="min-w-0">
                  <p className="font-semibold text-ink">{item.productName}</p>
                  <p className="font-secondary text-xs text-muted-foreground">
                    {item.color} · {item.size} · Qty {item.quantity}
                  </p>
                </div>
                <Price amount={item.lineTotal} className="shrink-0 text-sm" />
              </li>
            ))}
          </ul>

          <dl className="mt-4 space-y-2 border-t border-border pt-4 text-sm">
            <div className="flex items-center justify-between">
              <dt className="font-secondary text-muted-foreground">Subtotal</dt>
              <dd>
                <Price amount={order.subtotal} className="text-sm" />
              </dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="font-secondary text-muted-foreground">
                {getHomeDeliveryLabel(order.deliveryArea ?? null)}
              </dt>
              <dd>
                <Price amount={order.deliveryCharge} className="text-sm" />
              </dd>
            </div>
            <div className="flex items-center justify-between border-t border-border pt-3">
              <dt className="text-base font-bold text-ink">Total</dt>
              <dd>
                <Price amount={order.total} className="text-xl" />
              </dd>
            </div>
          </dl>
        </div>

        <div className="mt-8 text-center">
          <Link
            href="/"
            onClick={handleContinueShopping}
            className="inline-flex min-h-11 items-center justify-center rounded-xl bg-brand px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
          >
            Continue shopping
          </Link>
        </div>
      </div>
    </div>
  )
}
