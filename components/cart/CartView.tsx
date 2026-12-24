"use client"

import Link from "next/link"
import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react"
import { useCart } from "@/components/cart/CartProvider"
import { ProductCode } from "@/components/product/ProductCode"
import { Price } from "@/components/ui/Price"
import { SafeImage } from "@/components/ui/SafeImage"

const MAX_LINE_QUANTITY = 10

const stepperButtonClass =
  "inline-flex size-11 cursor-pointer items-center justify-center text-ink transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand disabled:cursor-not-allowed disabled:text-muted-foreground disabled:opacity-40 disabled:hover:bg-transparent"

// Client view for /cart: lists cart lines, quantity steppers, subtotal, and checkout link
export function CartView() {
  const {
    items,
    isReady,
    subtotal,
    totalQuantity,
    updateQuantity,
    removeItem,
  } = useCart()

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
        <p className="mt-2 font-secondary text-sm text-muted-foreground">
          Browse our socks, pick your color and size, and add them here.
        </p>
        <Link
          href="/#products"
          className="mt-6 inline-flex min-h-11 cursor-pointer items-center justify-center rounded-xl bg-brand px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-dark focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:outline-none"
        >
          Continue shopping
        </Link>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            Your Cart
          </h1>
          <p className="mt-1 font-secondary text-sm text-muted-foreground">
            {totalQuantity} {totalQuantity === 1 ? "pair" : "pairs"} in your
            cart
          </p>
        </div>
        <Link
          href="/#products"
          className="inline-flex min-h-10 cursor-pointer items-center justify-center rounded-xl border border-border bg-white px-4 text-sm font-semibold text-ink transition-colors hover:border-ink/40"
        >
          Continue shopping
        </Link>
      </div>

      <div className="mt-6 grid grid-cols-1 items-start gap-6 md:grid-cols-12 lg:gap-8">
        <div className="divide-y divide-border rounded-2xl border border-border bg-white px-4 sm:px-6 md:col-span-8">
          {items.map((item) => (
            <div
              key={`${item.productId}-${item.color}-${item.size}`}
              className="flex gap-3 py-4 sm:gap-4 sm:py-5"
            >
              <Link
                href={`/products/${item.slug}`}
                className="size-20 shrink-0 cursor-pointer overflow-hidden rounded-xl bg-[#F4F4F6] sm:size-24"
              >
                <SafeImage
                  src={item.image}
                  alt={`${item.name} in ${item.color}`}
                  width={1200}
                  height={1200}
                  className="size-full object-cover"
                />
              </Link>

              <div className="flex min-w-0 flex-1 flex-col justify-between gap-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 space-y-1">
                    <Link
                      href={`/products/${item.slug}`}
                      className="block cursor-pointer truncate text-base font-semibold text-ink hover:text-brand"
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
                    className="-mt-1 -mr-2 inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-muted hover:text-ink focus-visible:ring-2 focus-visible:ring-brand focus-visible:outline-none"
                  >
                    <Trash2 className="size-4" aria-hidden="true" />
                  </button>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
                  <div className="inline-flex items-center rounded-xl border border-border bg-white">
                    <button
                      type="button"
                      disabled={item.quantity <= 1}
                      onClick={() =>
                        updateQuantity(
                          item.productId,
                          item.color,
                          item.size,
                          item.quantity - 1
                        )
                      }
                      aria-label={`Decrease quantity for ${item.name}`}
                      className={`${stepperButtonClass} rounded-l-xl`}
                    >
                      <Minus className="size-3.5" aria-hidden="true" />
                    </button>
                    <span
                      aria-live="polite"
                      className="min-w-8 text-center text-sm font-semibold text-ink tabular-nums"
                    >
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
                      className={`${stepperButtonClass} rounded-r-xl`}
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

        <aside className="md:col-span-4 lg:sticky lg:top-24">
          <div className="rounded-2xl border border-border bg-[#FAFAFB] p-4 sm:p-6">
            <h2 className="text-base font-bold text-ink">Order summary</h2>

            <dl className="mt-4 space-y-2 border-t border-border pt-4 text-sm">
              <div className="flex items-center justify-between gap-3">
                <dt className="font-secondary text-muted-foreground">
                  Items ({totalQuantity})
                </dt>
                <dd className="font-secondary text-muted-foreground">
                  {items.length} {items.length === 1 ? "line" : "lines"}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="font-semibold text-ink">Subtotal</dt>
                <dd>
                  <Price amount={subtotal} className="text-xl" />
                </dd>
              </div>
            </dl>

            <p className="mt-2 font-secondary text-xs text-muted-foreground">
              Delivery charge is calculated at checkout.
            </p>

            <Link
              href="/checkout"
              className="mt-5 inline-flex min-h-12 w-full cursor-pointer items-center justify-center rounded-xl bg-brand px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-dark focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:outline-none"
            >
              Proceed to checkout
            </Link>

            <Link
              href="/#products"
              className="mt-3 inline-flex min-h-11 w-full cursor-pointer items-center justify-center rounded-xl border border-border bg-white px-5 py-2.5 text-sm font-semibold text-ink transition-colors hover:border-ink/40"
            >
              Continue shopping
            </Link>
          </div>
        </aside>
      </div>
    </div>
  )
}
