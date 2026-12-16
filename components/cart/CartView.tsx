"use client"

import Link from "next/link"
import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react"
import { useCart } from "@/components/cart/CartProvider"
import { ProductCode } from "@/components/product/ProductCode"
import { Price } from "@/components/ui/Price"
import { SafeImage } from "@/components/ui/SafeImage"

const MAX_LINE_QUANTITY = 10

// Client view for /cart: lists cart lines, quantity steppers, subtotal, and checkout link
export function CartView() {
  const { items, isReady, subtotal, updateQuantity, removeItem } = useCart()

  if (!isReady) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="h-40 animate-pulse rounded-2xl bg-[#F4F4F6]" />
      </div>
    )
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto flex max-w-xl flex-col items-center justify-center px-4 py-16 text-center sm:px-6">
        <div className="flex size-16 items-center justify-center rounded-full bg-[#F4F4F6] text-muted-foreground">
          <ShoppingBag className="size-7" aria-hidden="true" />
        </div>
        <h1 className="mt-4 text-2xl font-bold tracking-tight text-ink">
          Your cart is empty
        </h1>
        <p className="font-secondary mt-2 text-sm text-muted-foreground">
          Browse our socks, pick your color and size, and add them here.
        </p>
        <Link
          href="/#products"
          className="mt-6 inline-flex min-h-11 items-center justify-center rounded-xl bg-brand px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
        >
          Continue shopping
        </Link>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
        Your Cart
      </h1>

      <div className="mt-6 grid grid-cols-1 gap-8 md:grid-cols-12">
        <div className="divide-y divide-border rounded-2xl border border-border bg-white px-4 sm:px-6 md:col-span-8">
          {items.map((item) => (
            <div
              key={`${item.productId}-${item.color}-${item.size}`}
              className="flex gap-4 py-5"
            >
              <Link
                href={`/products/${item.slug}`}
                className="size-24 shrink-0 overflow-hidden rounded-xl bg-[#F4F4F6]"
              >
                <SafeImage
                  src={item.image}
                  alt={`${item.name} in ${item.color}`}
                  width={1200}
                  height={1200}
                  className="size-full object-cover"
                />
              </Link>

              <div className="flex min-w-0 flex-1 flex-col justify-between gap-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 space-y-1">
                    <Link
                      href={`/products/${item.slug}`}
                      className="block truncate text-base font-semibold text-ink hover:text-brand"
                    >
                      {item.name}
                    </Link>
                    <ProductCode code={item.productCode} />
                    <p className="font-secondary text-xs text-muted-foreground">
                      {item.color} · {item.size}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      removeItem(item.productId, item.color, item.size)
                    }
                    aria-label={`Remove ${item.name} (${item.color}, ${item.size})`}
                    className="-mt-1 -mr-2 inline-flex size-11 shrink-0 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-muted hover:text-ink"
                  >
                    <Trash2 className="size-4" aria-hidden="true" />
                  </button>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <div className="inline-flex items-center rounded-xl border border-border bg-white">
                    <button
                      type="button"
                      onClick={() =>
                        updateQuantity(
                          item.productId,
                          item.color,
                          item.size,
                          item.quantity - 1
                        )
                      }
                      aria-label={`Decrease quantity for ${item.name}`}
                      className="inline-flex size-11 items-center justify-center rounded-l-xl text-ink transition-colors hover:bg-muted"
                    >
                      <Minus className="size-3.5" aria-hidden="true" />
                    </button>
                    <span className="min-w-8 text-center text-sm font-semibold tabular-nums text-ink">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      disabled={item.quantity >= MAX_LINE_QUANTITY}
                      onClick={() =>
                        updateQuantity(
                          item.productId,
                          item.color,
                          item.size,
                          item.quantity + 1
                        )
                      }
                      aria-label={`Increase quantity for ${item.name}`}
                      className="inline-flex size-11 items-center justify-center rounded-r-xl text-ink transition-colors hover:bg-muted disabled:opacity-40"
                    >
                      <Plus className="size-3.5" aria-hidden="true" />
                    </button>
                  </div>

                  <Price
                    amount={item.price * item.quantity}
                    className="text-base"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>

        <aside className="md:col-span-4">
          <div className="rounded-2xl border border-border bg-[#FAFAFB] p-5 sm:p-6">
            <h2 className="text-base font-bold text-ink">Order summary</h2>

            <div className="mt-4 flex items-center justify-between border-t border-border pt-4">
              <span className="text-sm font-semibold text-ink">Subtotal</span>
              <Price amount={subtotal} className="text-xl" />
            </div>

            <p className="font-secondary mt-2 text-xs text-muted-foreground">
              Delivery charge is calculated at checkout
            </p>

            <Link
              href="/checkout"
              className="mt-5 inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-brand px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
            >
              Proceed to checkout
            </Link>

            <Link
              href="/#products"
              className="mt-3 inline-flex min-h-11 w-full items-center justify-center rounded-xl border border-border bg-white px-5 py-2.5 text-sm font-semibold text-ink transition-colors hover:border-ink/40"
            >
              Continue shopping
            </Link>
          </div>
        </aside>
      </div>
    </div>
  )
}
