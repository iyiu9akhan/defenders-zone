"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Loader2, ShoppingBag } from "lucide-react"
import { useCart } from "@/components/cart/CartProvider"
import { FormField } from "@/components/checkout/FormField"
import { LocationCombobox } from "@/components/checkout/LocationCombobox"
import { OrderRecoveryCard } from "@/components/checkout/OrderRecoveryCard"
import { markFreshOrderNavigation } from "@/components/checkout/OrderSuccessView"
import { Price } from "@/components/ui/Price"
import { SafeImage } from "@/components/ui/SafeImage"
import { useToast } from "@/components/ui/ToastProvider"
import { getServerLocationName } from "@/data/server-location-aliases"
import { createOrder } from "@/lib/api"
import {
  DIVISIONS,
  getDeliveryCharge,
  getDistricts,
  getHomeDeliveryLabel,
  getUpazilas,
  resolveDeliveryArea,
} from "@/lib/delivery"
import {
  getExternalBrowserHref,
  getInAppBrowserName,
} from "@/lib/in-app-browser"
import { reportCheckoutError } from "@/lib/telemetry"
import { buildCheckoutFallbackMessage, getWhatsAppUrl } from "@/lib/whatsapp"
import type { OrderCustomer } from "@/types"

const LAST_ORDER_STORAGE_KEY = "dz-last-order"

// Idempotency key: generated once per checkout attempt, reused on Retry, reset only
// when order succeeds or cart contents change. Sent as both Idempotency-Key header
// and idempotencyKey field in the JSON body so the backend can deduplicate.
const IDEMPOTENCY_KEY_STORAGE_KEY = "dz-checkout-idempotency-key"

const PHONE_REGEX = /^01[3-9]\d{8}$/

// The server strips spaces and dashes before validating the phone number.
function normalizePhone(value: string): string {
  return value.replace(/[\s-]+/g, "")
}

type CheckoutField =
  | "name"
  | "phone"
  | "houseNo"
  | "roadNo"
  | "division"
  | "district"
  | "upazila"
  | "note"

type FormErrors = Partial<Record<CheckoutField, string>>

interface RecoveryState {
  message: string
  inAppBrowserName: string | null
  externalBrowserHref: string | null
}

const initialCustomer: OrderCustomer = {
  name: "",
  phone: "",
  houseNo: "",
  roadNo: "",
  division: "",
  district: "",
  upazila: "",
  note: "",
}

const inputBaseClass =
  "font-secondary min-h-11 w-full rounded-xl border border-border bg-white px-3.5 py-2.5 text-base text-ink placeholder:text-muted-foreground/70 transition-colors focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"

// Map a POST /orders error to the field that should show it inline. The server
// returns `field` for location errors; older responses only have a message.
function mapOrderErrorToFields(message: string, field?: string): FormErrors {
  const normalized = message.toLowerCase()
  const errors: FormErrors = {}

  if (field === "division" || field === "district" || field === "upazila") {
    errors[field] = message
  }

  if (normalized.includes("invalid division, district or upazila")) {
    errors.district ??=
      "We could not verify this district. Please select it again."
    errors.upazila ??=
      "We could not verify this upazila / thana. Please select it again."
  }
  if (
    normalized.includes("division is required") ||
    normalized.includes("division must be")
  ) {
    errors.division = message
  }
  if (
    normalized.includes("district is required") ||
    normalized.includes("district must be")
  ) {
    errors.district = message
  }
  if (
    normalized.includes("upazila / thana is required") ||
    normalized.includes("upazila / thana must be")
  ) {
    errors.upazila = message
  }
  if (
    normalized.includes("name is required") ||
    normalized.includes("name must be")
  ) {
    errors.name = message
  }
  if (normalized.includes("phone")) {
    errors.phone = message
  }
  if (normalized.includes("house no")) {
    errors.houseNo = message
  }
  if (normalized.includes("road no")) {
    errors.roadNo = message
  }
  if (normalized.includes("note")) {
    errors.note = message
  }

  return errors
}

// Checkout form + live order summary; submits order to POST /orders
export function CheckoutForm() {
  const router = useRouter()
  const { items, isReady, subtotal, clearCart } = useCart()
  const { showToast } = useToast()

  const [customer, setCustomer] = React.useState<OrderCustomer>(initialCustomer)
  const [errors, setErrors] = React.useState<FormErrors>({})
  const [serverError, setServerError] = React.useState("")
  const [recovery, setRecovery] = React.useState<RecoveryState | null>(null)
  const [isSubmitting, setIsSubmitting] = React.useState(false)
  const [isRedirecting, setIsRedirecting] = React.useState(false)
  // Guards against double taps before React re-renders the disabled button.
  const submitLockRef = React.useRef(false)
  // Idempotency key: persisted across rerenders so Retry re-sends the exact same key.
  const idempotencyKeyRef = React.useRef<string>("")

  // Ensure idempotency key is initialized on mount
  React.useEffect(() => {
    try {
      const stored = window.sessionStorage.getItem(IDEMPOTENCY_KEY_STORAGE_KEY)
      if (stored) {
        idempotencyKeyRef.current = stored
      } else {
        const key = crypto.randomUUID()
        idempotencyKeyRef.current = key
        try {
          window.sessionStorage.setItem(IDEMPOTENCY_KEY_STORAGE_KEY, key)
        } catch {
          // Ignore private browsing / quota errors
        }
      }
    } catch {
      // Fall back to generating a new key on submit
    }
  }, [])

  // Delivery area is derived from the three location dropdowns.
  const deliveryArea = React.useMemo(() => {
    if (!customer.division || !customer.district || !customer.upazila) {
      return null
    }
    return resolveDeliveryArea(
      customer.division,
      customer.district,
      customer.upazila
    )
  }, [customer.division, customer.district, customer.upazila])
  const deliveryCharge =
    deliveryArea === null ? null : getDeliveryCharge(deliveryArea)
  const total = deliveryCharge === null ? null : subtotal + deliveryCharge

  const districtOptions = React.useMemo(
    () => (customer.division ? getDistricts(customer.division) : []),
    [customer.division]
  )
  const upazilaOptions = React.useMemo(
    () =>
      customer.division && customer.district
        ? getUpazilas(customer.division, customer.district)
        : [],
    [customer.division, customer.district]
  )

  function updateField(field: CheckoutField, value: string) {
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
    field: "division" | "district" | "upazila",
    value: string
  ) {
    setCustomer((prev) => {
      if (prev[field] === value) return prev
      if (field === "division") {
        return { ...prev, division: value, district: "", upazila: "" }
      }
      if (field === "district") {
        return { ...prev, district: value, upazila: "" }
      }
      return { ...prev, upazila: value }
    })

    setErrors((prev) => {
      const next = { ...prev }
      delete next[field]
      if (field === "division") {
        delete next.district
        delete next.upazila
      }
      if (field === "district") {
        delete next.upazila
      }
      return next
    })
  }

  // Validate required customer fields and return any errors
  function validate(): FormErrors {
    const next: FormErrors = {}
    if (!customer.name.trim()) next.name = "Full name is required."
    if (!PHONE_REGEX.test(normalizePhone(customer.phone))) {
      next.phone = "Enter a valid 11-digit phone number (01XXXXXXXXX)."
    }
    if (!customer.houseNo.trim()) next.houseNo = "House no is required."
    if (!customer.division) next.division = "Please select a division."
    if (!customer.district) next.district = "Please select a district."
    if (!customer.upazila) next.upazila = "Please select an upazila / thana."
    if (
      customer.division &&
      customer.district &&
      customer.upazila &&
      !resolveDeliveryArea(
        customer.division,
        customer.district,
        customer.upazila
      )
    ) {
      next.upazila = "Select a valid Division, District and Upazila / Thana."
    }
    return next
  }

  function focusFirstError(nextErrors: FormErrors) {
    const firstKey = Object.keys(nextErrors)[0]
    if (!firstKey) return
    const el = document.getElementById(firstKey)
    if (!el) return
    el.scrollIntoView({ behavior: "smooth", block: "center" })
    try {
      el.focus({ preventScroll: true })
    } catch {
      el.focus()
    }
  }

  async function submitOrder() {
    // Synchronous double-click lock: check and set immediately, before any await,
    // so rapid clicks are blocked before the async work begins.
    if (submitLockRef.current || isSubmitting || isRedirecting) return

    setServerError("")
    setRecovery(null)

    const nextErrors = validate()
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      focusFirstError(nextErrors)
      return
    }

    // Set lock synchronously before the await — prevents double-submission even
    // if the user clicks before React re-renders the disabled state.
    submitLockRef.current = true
    setErrors({})
    setIsSubmitting(true)

    let orderSaved = false
    try {
      const result = await createOrder({
        customer: {
          name: customer.name.trim(),
          phone: normalizePhone(customer.phone),
          houseNo: customer.houseNo.trim(),
          roadNo: customer.roadNo.trim(),
          division: customer.division.trim(),
          district: customer.district.trim(),
          upazila: getServerLocationName(
            customer.district.trim(),
            customer.upazila.trim()
          ),
          note: customer.note.trim(),
        },
        items: items.map((item) => ({
          productId: item.productId,
          color: item.color,
          size: item.size,
          quantity: item.quantity,
        })),
        idempotencyKey: idempotencyKeyRef.current,
      })

      if (!result.ok) {
        // Error path: reset lock and show recovery/toast
        submitLockRef.current = false
        setIsSubmitting(false)

        if (result.kind === "validation") {
          const fieldErrors = mapOrderErrorToFields(result.message, result.field)
          if (Object.keys(fieldErrors).length > 0) {
            setErrors(fieldErrors)
            focusFirstError(fieldErrors)
          }
          setServerError(result.message)
        } else {
          setRecovery({
            message: result.message,
            inAppBrowserName: getInAppBrowserName(),
            externalBrowserHref: getExternalBrowserHref(window.location.href),
          })
        }

        reportCheckoutError({
          kind: result.kind,
          status: result.status,
          attempts: result.attempts,
          durationMs: result.durationMs,
          deliveryArea,
        })
        return
      }

      // Success path: save order to sessionStorage with robust error handling
      try {
        window.sessionStorage.setItem(
          LAST_ORDER_STORAGE_KEY,
          JSON.stringify(result.order)
        )
        orderSaved = true
      } catch {
        // Proceed even if sessionStorage is unavailable; navigation still works
      }

      setIsRedirecting(true)
      markFreshOrderNavigation()
      showToast({
        title: "Order confirmed",
        description: `Order ID: ${result.order.orderId}`,
      })
      clearCart()
      router.replace("/order-success")
    } finally {
      // Ensure lock is always released so the button re-enables even if
      // something unexpected throws above. Do not reset on success path
      // where we already handled it.
      if (!orderSaved) {
        submitLockRef.current = false
        setIsSubmitting(false)
      }
    }
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    void submitOrder()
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
        <p className="mt-2 font-secondary text-sm text-muted-foreground">
          Add socks to your cart before checking out.
        </p>
        <Link
          href="/#products"
          className="mt-6 inline-flex min-h-11 cursor-pointer items-center justify-center rounded-xl bg-brand px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-dark"
        >
          Browse socks
        </Link>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            Checkout
          </h1>
          <p className="mt-1 font-secondary text-sm text-muted-foreground">
            {items.length} {items.length === 1 ? "item" : "items"} in your order
          </p>
        </div>
        <Link
          href="/cart"
          className="inline-flex min-h-10 cursor-pointer items-center justify-center rounded-xl border border-border bg-white px-4 text-sm font-semibold text-ink transition-colors hover:border-ink/40"
        >
          Back to cart
        </Link>
      </div>

      {serverError && (
        <div
          role="alert"
          className="mt-5 rounded-xl border border-brand bg-brand-soft px-4 py-3 text-sm font-semibold text-brand"
        >
          {serverError}
        </div>
      )}

      {recovery && (
        <OrderRecoveryCard
          message={recovery.message}
          isRetrying={isSubmitting}
          whatsAppHref={getWhatsAppUrl(
            buildCheckoutFallbackMessage({
              items,
              subtotal,
              deliveryArea,
              deliveryCharge,
              total,
              customer,
            })
          )}
          externalBrowserHref={recovery.externalBrowserHref}
          inAppBrowserName={recovery.inAppBrowserName}
          onRetry={() => void submitOrder()}
        />
      )}

      <form
        onSubmit={handleSubmit}
        noValidate
        className="mt-6 grid grid-cols-1 items-start gap-6 md:grid-cols-12 lg:gap-8"
      >
        <div className="space-y-5 rounded-2xl border border-border bg-white p-4 sm:p-6 md:col-span-7">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-lg font-bold text-ink">Delivery details</h2>
            <span className="font-secondary text-xs text-muted-foreground">
              * required
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField id="name" label="Full name" required error={errors.name}>
              <input
                id="name"
                name="name"
                type="text"
                maxLength={80}
                autoComplete="name"
                value={customer.name}
                onChange={(e) => updateField("name", e.target.value)}
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? "name-error" : undefined}
                placeholder="Your full name"
                className={inputBaseClass}
              />
            </FormField>

            <FormField id="phone" label="Phone" required error={errors.phone}>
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
                maxLength={120}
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
                maxLength={120}
                autoComplete="address-line2"
                value={customer.roadNo}
                onChange={(e) => updateField("roadNo", e.target.value)}
                aria-invalid={Boolean(errors.roadNo)}
                aria-describedby={errors.roadNo ? "roadNo-error" : undefined}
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
              id="district"
              label="District"
              required
              error={errors.district}
            >
              <LocationCombobox
                key={`district-${customer.division}`}
                id="district"
                value={customer.district}
                options={districtOptions}
                placeholder="Select District"
                searchPlaceholder="Search district..."
                disabled={!customer.division}
                invalid={Boolean(errors.district)}
                describedBy={errors.district ? "district-error" : undefined}
                onChange={(value) => updateLocation("district", value)}
              />
            </FormField>
          </div>

          <FormField
            id="upazila"
            label="Upazila / Thana"
            required
            error={errors.upazila}
          >
            <LocationCombobox
              key={`upazila-${customer.division}-${customer.district}`}
              id="upazila"
              value={customer.upazila}
              options={upazilaOptions}
              placeholder="Select Upazila / Thana"
              searchPlaceholder="Search upazila / thana..."
              disabled={!customer.district}
              invalid={Boolean(errors.upazila)}
              describedBy={errors.upazila ? "upazila-error" : undefined}
              onChange={(value) => updateLocation("upazila", value)}
            />
          </FormField>

          <FormField id="note" label="Note (optional)" error={errors.note}>
            <textarea
              id="note"
              name="note"
              rows={2}
              maxLength={300}
              value={customer.note}
              onChange={(e) => updateField("note", e.target.value)}
              aria-invalid={Boolean(errors.note)}
              aria-describedby={errors.note ? "note-error" : undefined}
              placeholder="Delivery instructions or landmark (optional)"
              className={inputBaseClass}
            />
          </FormField>
        </div>

        <aside className="md:col-span-5 lg:sticky lg:top-24 lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto lg:overscroll-contain">
          <div className="rounded-2xl border border-border bg-[#FAFAFB] p-4 sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-lg font-bold text-ink">Order summary</h2>
              <span className="font-secondary text-xs text-muted-foreground">
                {items.length} {items.length === 1 ? "line" : "lines"}
              </span>
            </div>

            <ul className="mt-4 divide-y divide-border border-y border-border">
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
                    <p className="mt-0.5 font-secondary text-xs text-muted-foreground">
                      {item.quantity} ×{" "}
                      <Price amount={item.price} className="text-xs" />
                    </p>
                  </div>
                  <Price
                    amount={item.price * item.quantity}
                    className="shrink-0 text-sm"
                  />
                </li>
              ))}
            </ul>

            <dl className="mt-4 space-y-2.5 text-sm">
              <div className="flex items-center justify-between gap-3">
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
              <div className="flex items-center justify-between gap-3 border-t border-border pt-3">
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

            <p className="mt-3 font-secondary text-xs text-muted-foreground">
              Home delivery charge is based on your Division, District and
              Upazila / Thana.
            </p>

            <button
              type="submit"
              disabled={isSubmitting}
              aria-busy={isSubmitting}
              className="mt-5 inline-flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-brand px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-dark focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting && (
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              )}
              {isSubmitting ? "Placing order..." : "Confirm order"}
            </button>
          </div>
        </aside>
      </form>
    </div>
  )
}
