export type CategorySlug = "ankle" | "crew" | "sports" | "formal"

export interface CategoryItem {
  slug: CategorySlug
  name: string
  description: string
}

export interface Banner {
  id: string
  eyebrow: string
  title: string
  subtitle: string
  ctaLabel: string
  ctaHref: string
  image: string
  alt: string
}

export type SockSize = "M (39–42)" | "L (43–45)" | "Free size"

export interface ProductSizeOption {
  label: SockSize
  inStock: boolean
}

export interface ProductColorOption {
  name: string
  hex: string
  inStock: boolean
  images: string[]
}

export interface Product {
  id: string
  slug: string
  name: string
  category: CategorySlug
  price: number
  shortDescription: string
  description: string
  features: string[]
  fabric: string
  care: string
  colors: ProductColorOption[]
  sizes: ProductSizeOption[]
}

export interface SizeGuideRow {
  size: SockSize
  euSize: string
  footLengthCm: string
}

export interface NavLinkItem {
  label: string
  href: string
  enabled: boolean
  external?: boolean
}
