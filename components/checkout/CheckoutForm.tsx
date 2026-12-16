"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ShoppingBag } from "lucide-react"
import { useCart } from "@/components/cart/CartProvider"
import { FormField } from "@/components/checkout/FormField"
import { markFreshOrderNavigation } from "@/components/checkout/OrderSuccessView"
import { Price } from "@/components/ui/Price"
import { SafeImage } from "@/components/ui/SafeImage"
import { useToast } from "@/components/ui/ToastProvider"
import { siteConfig } from "@/config/site"
import { createOrder } from "@/lib/api"
import { cn } from "@/lib/utils"
import type { DeliveryArea, OrderCustomer } from "@/types"

const LAST_ORDER_STORAGE_KEY = "dz-last-order"

const DIVISIONS = [
  "Barishal",
  "Chattogram",
  "Dhaka",
  "Khulna",
  "Mymensingh",
  "Rajshahi",
  "Rangpur",
  "Sylhet",
] as const

const PHONE_REGEX = /^01[3-9]\d{8}$/

type FormErrors = Partial<Record<keyof OrderCustomer, string>>

const initialCustomer: OrderCustomer = {
  name: "",
  phone: "",
  houseNo: "",
  roadNo: "",
  area: "",
  city: "",
  division: "",
  note: "",
}

const inputBaseClass =
  "font-secondary min-h-11 w-full rounded-xl border border-border bg-white px-3.5 py-2.5 text-base text-ink placeholder:text-muted-foreground/70 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"

// Checkout form + live order summary; submits order to POST /orders
export function CheckoutForm() {
  const router = useRouter()
  const { items, isReady, subtotal, clearCart } = useCart()
  const { showToast } = useToast()

  const [customer, setCustomer] = React.useState<OrderCustomer>(initialCustomer)
  const [deliveryArea, setDeliveryArea] =
    React.useState<DeliveryArea>("inside-dhaka")
  const [errors, setErrors] = React.useState<FormErrors>({})
  const [serverError, setServerError] = React.useState("")
  const [isSubmitting, setIsSubmitting] = React.useState(false)
  const [isRedirecting, setIsRedirecting] = React.useState(false)

  const deliveryCharge =
    deliveryArea === "inside-dhaka"
      ? siteConfig.deliveryCharges.insideDhaka
      : siteConfig.deliveryCharges.outsideDhaka
  const total = subtotal + deliveryCharge

  function updateField(field: keyof OrderCustomer, value: string) {
    setCustomer((prev) => ({ ...prev, [field]: value }))
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev }
        delete next[field]
        return next
      })
    }
  }

  // Validate required customer fields and return any errors
  function validate(): FormErrors {
    const next: FormErrors = {}
    if (!customer.name.trim()) next.name = "Full name is required."
    if (!PHONE_REGEX.test(customer.phone.trim())) {
      next.phone = "Enter a valid 11-digit phone number (01XXXXXXXXX)."
    }
    if (!customer.houseNo.trim()) next.houseNo = "House no is required."
    if (!customer.area.trim()) next.area = "Area / Thana is required."
    if (!customer.city.trim()) next.city = "City / District is required."
    if (!customer.division.trim()) next.division = "Please select a division."
    return next
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (isSubmitting || isRedirecting) return

    setServerError("")
    const nextErrors = validate()
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      const firstKey = Object.keys(nextErrors)[0]
      const el = document.getElementById(firstKey)
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "center" })
        el.focus()
      }
      return
    }

    setIsSubmitting(true)
    const result = await createOrder({
      customer: {
        name: customer.name.trim(),
        phone: customer.phone.trim(),
        houseNo: customer.houseNo.trim(),
        roadNo: customer.roadNo.trim(),
        area: customer.area.trim(),
        city: customer.city.trim(),
        division: customer.division.trim(),
        note: customer.note.trim(),
      },
      deliveryArea,
      items: items.map((item) => ({
        productId: item.productId,
        color: item.color,
        size: item.size,
        quantity: item.quantity,
      })),
    })

    if (!result.ok) {
      setServerError(result.message)
      setIsSubmitting(false)
      window.scrollTo({ top: 0, behavior: "smooth" })
      return
    }

    try {
      window.sessionStorage.setItem(
        LAST_ORDER_STORAGE_KEY,
        JSON.stringify(result.order)
      )
    } catch {
      // Proceed even if sessionStorage is unavailable
    }

    setIsRedirecting(true)
    markFreshOrderNavigation()
    showToast({
      title: "Order confirmed",
      description: `Order ID: ${result.order.orderId}`,
    })
    clearCart()
    router.replace("/order-success")
  }

  if (!isReady || isRedirecting) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="h-56 animate-pulse rounded-2xl bg-[#F4F4F6]" />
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
          Add socks to your cart before checking out.
        </p>
        <Link
          href="/#products"
          className="mt-6 inline-flex min-h-11 items-center justify-center rounded-xl bg-brand px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-dark"
        >
          Browse socks
        </Link>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
        Checkout
      </h1>

      {serverError && (
        <div
          role="alert"
          className="mt-5 rounded-xl border border-brand bg-brand-soft px-4 py-3 text-sm font-semibold text-brand"
        >
          {serverError}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        noValidate
        className="mt-6 grid grid-cols-1 gap-8 md:grid-cols-12"
      >
        <div className="space-y-6 rounded-2xl border border-border bg-white p-5 sm:p-6 md:col-span-7">
          <h2 className="text-lg font-bold text-ink">Delivery details</h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField
              id="name"
              label="Full name"
              required
              error={errors.name}
            >
              <input
                id="name"
                name="name"
                type="text"
                autoComplete="name"
                value={customer.name}
                onChange={(e) => updateField("name", e.target.value)}
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? "name-error" : undefined}
                placeholder="Your full name"
                className={inputBaseClass}
              />
            </FormField>

            <FormField
              id="phone"
              label="Phone"
              required
              error={errors.phone}
            >
              <input
                id="phone"
                name="phone"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                value={customer.phone}
                onChange={(e) => updateField("phone", e.target.value)}
                aria-invalid={Boolean(errors.phone)}
                aria-describedby={errors.phone ? "phone-error" : undefined}
                placeholder="01XXXXXXXXX"
                className={inputBaseClass}
              />
            </FormField>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField
              id="houseNo"
              label="House no"
              required
              error={errors.houseNo}
            >
              <input
                id="houseNo"
                name="houseNo"
                type="text"
                autoComplete="address-line1"
                value={customer.houseNo}
                onChange={(e) => updateField("houseNo", e.target.value)}
                aria-invalid={Boolean(errors.houseNo)}
                aria-describedby={errors.houseNo ? "houseNo-error" : undefined}
                placeholder="House / Flat / Holding no"
                className={inputBaseClass}
              />
            </FormField>

            <FormField id="roadNo" label="Road no" error={errors.roadNo}>
              <input
                id="roadNo"
                name="roadNo"
                type="text"
                autoComplete="address-line2"
                value={customer.roadNo}
                onChange={(e) => updateField("roadNo", e.target.value)}
                placeholder="Road / Block / Sector (optional)"
                className={inputBaseClass}
              />
            </FormField>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField
              id="area"
              label="Area / Thana"
              required
              error={errors.area}
            >
              <input
                id="area"
                name="area"
                type="text"
                autoComplete="address-level3"
                value={customer.area}
                onChange={(e) => updateField("area", e.target.value)}
                aria-invalid={Boolean(errors.area)}
                aria-describedby={errors.area ? "area-error" : undefined}
                placeholder="e.g. Dhanmondi, Mirpur"
                className={inputBaseClass}
              />
            </FormField>

            <FormField
              id="city"
              label="City / District"
              required
              error={errors.city}
            >
              <input
                id="city"
                name="city"
                type="text"
                autoComplete="address-level2"
                value={customer.city}
                onChange={(e) => updateField("city", e.target.value)}
                aria-invalid={Boolean(errors.city)}
                aria-describedby={errors.city ? "city-error" : undefined}
                placeholder="e.g. Dhaka, Chattogram"
                className={inputBaseClass}
              />
            </FormField>
          </div>

          <FormField
            id="division"
            label="Division"
            required
            error={errors.division}
          >
            <select
              id="division"
              name="division"
              autoComplete="address-level1"
              value={customer.division}
              onChange={(e) => updateField("division", e.target.value)}
              aria-invalid={Boolean(errors.division)}
              aria-describedby={errors.division ? "division-error" : undefined}
              className={inputBaseClass}
            >
              <option value="">Select division</option>
              {DIVISIONS.map((div) => (
                <option key={div} value={div}>
                  {div}
                </option>
              ))}
            </select>
          </FormField>

          <fieldset className="space-y-2.5">
            <legend className="text-sm font-semibold text-ink">
              Delivery area
            </legend>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label
                className={cn(
                  "flex min-h-12 cursor-pointer items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm transition-colors",
                  deliveryArea === "inside-dhaka"
                    ? "border-brand bg-brand-soft font-semibold text-ink"
                    : "border-border bg-white text-ink hover:border-ink/40"
                )}
              >
                <span className="flex items-center gap-2.5">
                  <input
                    type="radio"
                    name="deliveryArea"
                    value="inside-dhaka"
                    checked={deliveryArea === "inside-dhaka"}
                    onChange={() => setDeliveryArea("inside-dhaka")}
                    className="size-4 accent-[var(--brand)]"
                  />
                  <span>Inside Dhaka city</span>
                </span>
                <Price
                  amount={siteConfig.deliveryCharges.insideDhaka}
                  className="text-sm"
                />
              </label>

              <label
                className={cn(
                  "flex min-h-12 cursor-pointer items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm transition-colors",
                  deliveryArea === "outside-dhaka"
                    ? "border-brand bg-brand-soft font-semibold text-ink"
                    : "border-border bg-white text-ink hover:border-ink/40"
                )}
              >
                <span className="flex items-center gap-2.5">
                  <input
                    type="radio"
                    name="deliveryArea"
                    value="outside-dhaka"
                    checked={deliveryArea === "outside-dhaka"}
                    onChange={() => setDeliveryArea("outside-dhaka")}
                    className="size-4 accent-[var(--brand)]"
                  />
                  <span>Outside Dhaka</span>
                </span>
                <Price
                  amount={siteConfig.deliveryCharges.outsideDhaka}
                  className="text-sm"
                />
              </label>
            </div>
          </fieldset>

          <FormField id="note" label="Note (optional)" error={errors.note}>
            <textarea
              id="note"
              name="note"
              rows={2}
              value={customer.note}
              onChange={(e) => updateField("note", e.target.value)}
              placeholder="Delivery instructions or landmark (optional)"
              className={inputBaseClass}
            />
          </FormField>
        </div>

        <aside className="md:col-span-5">
          <div className="rounded-2xl border border-border bg-[#FAFAFB] p-5 sm:p-6">
            <h2 className="text-lg font-bold text-ink">Order summary</h2>

            <ul className="mt-4 divide-y divide-border">
              {items.map((item) => (
                <li
                  key={`${item.productId}-${item.color}-${item.size}`}
                  className="flex items-center gap-3 py-3"
                >
                  <div className="size-14 shrink-0 overflow-hidden rounded-lg bg-[#F4F4F6]">
                    <SafeImage
                      src={item.image}
                      alt={item.name}
                      width={1200}
                      height={1200}
                      className="size-full object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-ink">
                      {item.name}
                    </p>
                    <p className="font-secondary text-xs text-muted-foreground">
                      {item.color} · {item.size}
                    </p>
                    <p className="font-secondary mt-0.5 text-xs text-muted-foreground">
                      {item.quantity} × <Price amount={item.price} className="text-xs" />
                    </p>
                  </div>
                  <Price
                    amount={item.price * item.quantity}
                    className="shrink-0 text-sm"
                  />
                </li>
              ))}
            </ul>

            <dl className="mt-4 space-y-2.5 border-t border-border pt-4 text-sm">
              <div className="flex items-center justify-between">
                <dt className="font-secondary text-muted-foreground">
                  Subtotal
                </dt>
                <dd>
                  <Price amount={subtotal} className="text-sm" />
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="font-secondary text-muted-foreground">
                  Delivery charge
                </dt>
                <dd>
                  <Price amount={deliveryCharge} className="text-sm" />
                </dd>
              </div>
              <div className="flex items-center justify-between border-t border-border pt-3">
                <dt className="text-base font-bold text-ink">Total</dt>
                <dd>
                  <Price amount={total} className="text-xl" />
                </dd>
              </div>
            </dl>

            <button
              type="submit"
              disabled={isSubmitting}
              className="mt-5 inline-flex min-h-12 w-full cursor-pointer items-center justify-center rounded-xl bg-brand px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? "Placing order..." : "Confirm order"}
            </button>
          </div>
        </aside>
      </form>
    </div>
  )
}
