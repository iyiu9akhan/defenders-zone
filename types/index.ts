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
  _id?: string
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
  createdAt?: string
  updatedAt?: string
}

export interface CartItem {
  productId: string
  productCode: string
  slug: string
  name: string
  color: string
  size: SockLength
  price: number
  image: string
  quantity: number
}

export type DeliveryArea = "inside-dhaka" | "outside-dhaka"

export interface OrderCustomer {
  name: string
  phone: string
  houseNo: string
  roadNo: string
  division: string
  district: string
  upazila: string
  note: string
  // Legacy aliases the server keeps alongside district/upazila for older clients.
  city?: string
  area?: string
  thana?: string
}

export interface CreateOrderItemPayload {
  productId: string
  color: string
  size: SockLength
  quantity: number
}

export interface CreateOrderPayload {
  customer: OrderCustomer
  items: CreateOrderItemPayload[]
  idempotencyKey?: string
}

export interface OrderLineItem {
  productId: string
  productCode: string
  productName: string
  color: string
  size: string
  price: number
  quantity: number
  lineTotal: number
}

export interface Order {
  orderId: string
  customer: OrderCustomer
  deliveryArea: DeliveryArea
  items: OrderLineItem[]
  subtotal: number
  deliveryCharge: number
  total: number
  status: string
  createdAt: string
}

export type CreateOrderErrorKind =
  "network" | "timeout" | "server" | "validation"

export type CreateOrderResult =
  | { ok: true; order: Order }
  | {
      ok: false
      message: string
      kind: CreateOrderErrorKind
      status?: number
      // Field name returned by the server for 400 location validation errors.
      field?: string
      attempts: number
      durationMs: number
    }

export interface NavLinkItem {
  label: string
  href: string
  enabled: boolean
  external?: boolean
}
