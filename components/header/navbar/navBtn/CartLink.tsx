"use client"

import Link from "next/link"
import { ShoppingBag } from "lucide-react"
import { useCart } from "@/components/cart/CartProvider"

// Header cart button linking to /cart with live quantity badge
export function CartLink() {
  const { totalQuantity, isReady } = useCart()
  const count = isReady ? totalQuantity : 0

  return (
    <Link
      href="/cart" prefetch={false}
      aria-label={count > 0 ? `View cart (${count} items)` : "View cart"}
      className="relative inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-border bg-white text-ink transition-colors hover:border-brand hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
    >
      <ShoppingBag className="size-5" aria-hidden="true" />
      {count > 0 && (
        <span className="absolute -top-1.5 -right-1.5 inline-flex min-w-5 items-center justify-center rounded-full bg-brand px-1.5 py-0.5 text-[11px] leading-none font-bold text-white tabular-nums">
          {count}
        </span>
      )}
    </Link>
  )
}
