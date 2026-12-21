"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ShoppingBag } from "lucide-react"
import { useCart } from "@/components/cart/CartProvider"
import { FormField } from "@/components/checkout/FormField"
import { LocationCombobox } from "@/components/checkout/LocationCombobox"
import { markFreshOrderNavigation } from "@/components/checkout/OrderSuccessView"
import { Price } from "@/components/ui/Price"
import { SafeImage } from "@/components/ui/SafeImage"
import { useToast } from "@/components/ui/ToastProvider"
import { createOrder } from "@/lib/api"
import {
  DIVISIONS,
  getDeliveryCharge,
  getDistricts,
  getHomeDeliveryLabel,
  getUpazilas,
  resolveDeliveryArea,
} from "@/lib/delivery"
import type { OrderCustomer } from "@/types"

const LAST_ORDER_STORAGE_KEY = "dz-last-order"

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
  const [errors, setErrors] = React.useState<FormErrors>({})
  const [serverError, setServerError] = React.useState("")
  const [isSubmitting, setIsSubmitting] = React.useState(false)
  const [isRedirecting, setIsRedirecting] = React.useState(false)

  // Delivery area is derived from the three location dropdowns.
  const deliveryArea = React.useMemo(() => {
    if (!customer.division || !customer.city || !customer.area) return null
    return resolveDeliveryArea(customer.division, customer.city, customer.area)
  }, [customer.division, customer.city, customer.area])
  const deliveryCharge =
    deliveryArea === null ? null : getDeliveryCharge(deliveryArea)
  const total = deliveryCharge === null ? null : subtotal + deliveryCharge

  const districtOptions = React.useMemo(
    () => (customer.division ? getDistricts(customer.division) : []),
    [customer.division]
  )
  const upazilaOptions = React.useMemo(
    () =>
      customer.division && customer.city
        ? getUpazilas(customer.division, customer.city)
        : [],
    [customer.division, customer.city]
  )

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

  // Location selections cascade: a new division clears district and upazila,
  // a new district clears the upazila.
  function updateLocation(
    field: "division" | "city" | "area",
    value: string
  ) {
    setCustomer((prev) => {
      if (field === "division") {
        return { ...prev, division: value, city: "", area: "" }
      }
      if (field === "city") {
        return { ...prev, city: value, area: "" }
      }
      return { ...prev, area: value }
    })

    setErrors((prev) => {
      const next = { ...prev }
      delete next[field]
      if (field === "division") {
        delete next.city
        delete next.area
      }
      if (field === "city") {
        delete next.area
      }
      return next
    })
  }

  // Validate required customer fields and return any errors
  function validate(): FormErrors {
    const next: FormErrors = {}
    if (!customer.name.trim()) next.name = "Full name is required."
    if (!PHONE_REGEX.test(customer.phone.trim())) {
      next.phone = "Enter a valid 11-digit phone number (01XXXXXXXXX)."
    }
    if (!customer.houseNo.trim()) next.houseNo = "House no is required."
    if (!customer.division) next.division = "Please select a division."
    if (!customer.city) next.city = "Please select a district."
    if (!customer.area) next.area = "Please select an upazila / thana."
    if (
      customer.division &&
      customer.city &&
      customer.area &&
      !resolveDeliveryArea(customer.division, customer.city, customer.area)
    ) {
      next.area = "Select a valid Division, District and Upazila / Thana."
    }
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
              id="division"
              label="Division"
              required
              error={errors.division}
            >
              <LocationCombobox
                id="division"
                value={customer.division}
                options={DIVISIONS}
                placeholder="Select Division"
                searchPlaceholder="Search division..."
                invalid={Boolean(errors.division)}
                describedBy={errors.division ? "division-error" : undefined}
                onChange={(value) => updateLocation("division", value)}
              />
            </FormField>

            <FormField
              id="city"
              label="District"
              required
              error={errors.city}
            >
              <LocationCombobox
                id="city"
                value={customer.city}
                options={districtOptions}
                placeholder="Select District"
                searchPlaceholder="Search district..."
                disabled={!customer.division}
                invalid={Boolean(errors.city)}
                describedBy={errors.city ? "city-error" : undefined}
                onChange={(value) => updateLocation("city", value)}
              />
            </FormField>
          </div>

          <FormField
            id="area"
            label="Upazila / Thana"
            required
            error={errors.area}
          >
            <LocationCombobox
              id="area"
              value={customer.area}
              options={upazilaOptions}
              placeholder="Select Upazila / Thana"
              searchPlaceholder="Search upazila / thana..."
              disabled={!customer.city}
              invalid={Boolean(errors.area)}
              describedBy={errors.area ? "area-error" : undefined}
              onChange={(value) => updateLocation("area", value)}
            />
          </FormField>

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
              <div className="flex items-center justify-between gap-3">
                <dt className="font-secondary text-muted-foreground">
                  {getHomeDeliveryLabel(deliveryArea)}
                </dt>
                <dd className="text-right">
                  {deliveryCharge === null ? (
                    <span className="font-secondary text-xs text-muted-foreground">
                      Select Division, District &amp; Upazila / Thana
                    </span>
                  ) : (
                    <Price amount={deliveryCharge} className="text-sm" />
                  )}
                </dd>
              </div>
              <div className="flex items-center justify-between border-t border-border pt-3">
                <dt className="text-base font-bold text-ink">Total</dt>
                <dd>
                  {total === null ? (
                    <span className="font-secondary text-sm text-muted-foreground">
                      Calculated after location
                    </span>
                  ) : (
                    <Price amount={total} className="text-xl" />
                  )}
                </dd>
              </div>
            </dl>

            <p className="font-secondary mt-3 text-xs text-muted-foreground">
              Home delivery charge is based on your Division, District and
              Upazila / Thana.
            </p>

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
