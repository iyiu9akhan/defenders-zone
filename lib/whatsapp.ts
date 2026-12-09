import { siteConfig } from "@/config/site"
import { formatPrice } from "@/lib/format"
import type { Product } from "@/types"

export function getWhatsAppUrl(message?: string): string {
  const base = `https://wa.me/${siteConfig.whatsappNumber}`
  if (!message) return base
  return `${base}?text=${encodeURIComponent(message)}`
}

export function buildGeneralChatMessage(): string {
  return `Hello ${siteConfig.brandName}, I want to know more about your socks.`
}

export function buildSupportMessage(): string {
  return `Hello ${siteConfig.brandName}, I need support.`
}

export function buildProductOrderMessage(
  product: Product,
  productUrl: string
): string {
  return [
    `Hello ${siteConfig.brandName}, I want to buy:`,
    `${product.name} (${product.code})`,
    `Brand: ${product.brand}`,
    `Price: ${formatPrice(product.price)}`,
    productUrl,
    "",
    "Color:",
    "Size (Length):",
    "Quantity:",
  ].join("\n")
}

export function buildRestockInquiryMessage(
  product: Product,
  productUrl: string
): string {
  return [
    `Hello ${siteConfig.brandName}, I want to ask about restock:`,
    `${product.name} (${product.code})`,
    `Brand: ${product.brand}`,
    `Price: ${formatPrice(product.price)}`,
    productUrl,
  ].join("\n")
}
