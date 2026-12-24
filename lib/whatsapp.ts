import { siteConfig } from "@/config/site"
import { getHomeDeliveryLabel } from "@/lib/delivery"
import { formatPrice } from "@/lib/format"
import type { CartItem, DeliveryArea, OrderCustomer, Product } from "@/types"

// Build a wa.me link with an optional pre-filled message
export function getWhatsAppUrl(message?: string): string {
  const base = `https://wa.me/${siteConfig.whatsappNumber}`
  if (!message) return base
  return `${base}?text=${encodeURIComponent(message)}`
}

// General inquiry message used by the header WhatsApp button
export function buildGeneralChatMessage(): string {
  return `Hello ${siteConfig.brandName}, I want to know more about your socks.`
}

// Support inquiry message used by the TopBar support link
export function buildSupportMessage(): string {
  return `Hello ${siteConfig.brandName}, I need support.`
}

// Restock inquiry message used when a selected color or size is out of stock
export function buildRestockInquiryMessage(
  product: Product,
  productUrl: string,
  colorName?: string
): string {
  const lines = [
    `Hello ${siteConfig.brandName}, I want to ask about restock:`,
    `${product.name} (${product.code})`,
    `Brand: ${product.brand}`,
  ]
  if (colorName) {
    lines.push(`Color: ${colorName}`)
  }
  lines.push(`Price: ${formatPrice(product.price)}`, productUrl)
  return lines.join("\n")
}

export interface CheckoutFallbackDetails {
  items: CartItem[]
  subtotal: number
  deliveryArea: DeliveryArea | null
  deliveryCharge: number | null
  total: number | null
  customer: OrderCustomer
}

// Pre-filled WhatsApp message used when checkout cannot confirm the order
// (for example inside the Facebook / Instagram in-app browser). It contains
// exactly what the shop needs to place the order manually.
export function buildCheckoutFallbackMessage({
  items,
  subtotal,
  deliveryArea,
  deliveryCharge,
  total,
  customer,
}: CheckoutFallbackDetails): string {
  const lines = [
    `Hello ${siteConfig.brandName}, I tried to place an order but checkout did not confirm it. Could you help me place it?`,
    "",
    "Items:",
  ]

  for (const item of items) {
    lines.push(
      `- ${item.quantity} x ${item.name} (${item.color}, ${item.size}) - ${formatPrice(item.price * item.quantity)}`
    )
  }

  lines.push("", `Subtotal: ${formatPrice(subtotal)}`)
  lines.push(
    deliveryCharge === null
      ? "Home delivery: to confirm"
      : `${getHomeDeliveryLabel(deliveryArea)}: ${formatPrice(deliveryCharge)}`
  )
  if (total !== null) {
    lines.push(`Total: ${formatPrice(total)}`)
  }

  lines.push("", "Delivery details:")
  if (customer.name.trim()) {
    lines.push(`Name: ${customer.name.trim()}`)
  }
  if (customer.phone.trim()) {
    lines.push(`Phone: ${customer.phone.trim()}`)
  }

  const address = [
    customer.houseNo,
    customer.roadNo,
    customer.upazila,
    customer.district,
    customer.division,
  ]
    .map((part) => part.trim())
    .filter(Boolean)
    .join(", ")
  if (address) {
    lines.push(`Address: ${address}`)
  }
  if (customer.note.trim()) {
    lines.push(`Note: ${customer.note.trim()}`)
  }

  return lines.join("\n")
}
