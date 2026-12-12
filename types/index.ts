export type SockLength = "Short" | "Semi Long" | "Long"
export type CategorySlug = SockLength
export type ProductBrand = "Redtape" | "Nike"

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
  mobileImage?: string
  alt: string
}

export const SOCK_LENGTHS: readonly SockLength[] = [
  "Short",
  "Semi Long",
  "Long",
] as const

export interface ProductSizeOption {
  label: SockLength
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
  code: string
  slug: string
  name: string
  brand: ProductBrand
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

export interface NavLinkItem {
  label: string
  href: string
  enabled: boolean
  external?: boolean
}
