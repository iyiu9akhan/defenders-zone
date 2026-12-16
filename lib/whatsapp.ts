import { siteConfig } from "@/config/site"
import { formatPrice } from "@/lib/format"
import type { Product } from "@/types"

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
