"use client"

import * as React from "react"
import type { CartItem, SockLength } from "@/types"

const CART_STORAGE_KEY = "dz-cart"
const MAX_LINE_QUANTITY = 10

interface CartContextValue {
  items: CartItem[]
  isReady: boolean
  totalQuantity: number
  subtotal: number
  addItem: (item: CartItem) => void
  updateQuantity: (
    productId: string,
    color: string,
    size: SockLength,
    quantity: number
  ) => void
  removeItem: (productId: string, color: string, size: SockLength) => void
  clearCart: () => void
}

const CartContext = React.createContext<CartContextValue | null>(null)

// Validate stored cart entries so corrupted localStorage never crashes the app
function isValidCartItem(raw: unknown): raw is CartItem {
  if (!raw || typeof raw !== "object") return false
  const obj = raw as Record<string, unknown>
  return (
    typeof obj.productId === "string" &&
    typeof obj.productCode === "string" &&
    typeof obj.slug === "string" &&
    typeof obj.name === "string" &&
    typeof obj.color === "string" &&
    typeof obj.size === "string" &&
    typeof obj.price === "number" &&
    Number.isFinite(obj.price) &&
    typeof obj.image === "string" &&
    typeof obj.quantity === "number" &&
    Number.isFinite(obj.quantity) &&
    obj.quantity >= 1
  )
}

// Clamp quantity between 1 and MAX_LINE_QUANTITY (10)
function clampQuantity(qty: number): number {
  return Math.max(1, Math.min(MAX_LINE_QUANTITY, Math.floor(qty)))
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = React.useState<CartItem[]>([])
  const [isReady, setIsReady] = React.useState(false)

  // Hydrate cart from localStorage after mount to prevent SSR/client mismatch
  React.useEffect(() => {
    const id = window.requestAnimationFrame(() => {
      try {
        const raw = window.localStorage.getItem(CART_STORAGE_KEY)
        if (raw) {
          const parsed: unknown = JSON.parse(raw)
          if (Array.isArray(parsed)) {
            setItems(
              parsed.filter(isValidCartItem).map((item) => ({
                ...item,
                quantity: clampQuantity(item.quantity),
              }))
            )
          }
        }
      } catch {
        // Ignore malformed or blocked localStorage
      }
      setIsReady(true)
    })
    return () => window.cancelAnimationFrame(id)
  }, [])

  // Persist cart changes back to localStorage once hydrated
  React.useEffect(() => {
    if (!isReady) return
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items))
    } catch {
      // Ignore storage quota or private browsing errors
    }
  }, [items, isReady])

  // Add a line item or merge quantities when productId + color + size match
  const addItem = React.useCallback((incoming: CartItem) => {
    const safeQty = clampQuantity(incoming.quantity)
    setItems((prev) => {
      const idx = prev.findIndex(
        (i) =>
          i.productId === incoming.productId &&
          i.color === incoming.color &&
          i.size === incoming.size
      )
      if (idx === -1) {
        return [...prev, { ...incoming, quantity: safeQty }]
      }
      return prev.map((item, i) =>
        i === idx
          ? { ...item, quantity: clampQuantity(item.quantity + safeQty) }
          : item
      )
    })
  }, [])

  // Update quantity for a specific line; remove line if quantity drops below 1
  const updateQuantity = React.useCallback(
    (productId: string, color: string, size: SockLength, quantity: number) => {
      if (quantity < 1) {
        setItems((prev) =>
          prev.filter(
            (i) =>
              !(i.productId === productId && i.color === color && i.size === size)
          )
        )
        return
      }
      const clamped = clampQuantity(quantity)
      setItems((prev) =>
        prev.map((item) =>
          item.productId === productId &&
          item.color === color &&
          item.size === size
            ? { ...item, quantity: clamped }
            : item
        )
      )
    },
    []
  )

  // Remove a line item by productId + color + size
  const removeItem = React.useCallback(
    (productId: string, color: string, size: SockLength) => {
      setItems((prev) =>
        prev.filter(
          (i) =>
            !(i.productId === productId && i.color === color && i.size === size)
        )
      )
    },
    []
  )

  // Clear all items (used after successful order submission)
  const clearCart = React.useCallback(() => {
    setItems([])
  }, [])

  const totalQuantity = React.useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  )

  const subtotal = React.useMemo(
    () => items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [items]
  )

  const value = React.useMemo<CartContextValue>(
    () => ({
      items,
      isReady,
      totalQuantity,
      subtotal,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
    }),
    [
      items,
      isReady,
      totalQuantity,
      subtotal,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
    ]
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

// Access cart state and actions inside client components
export function useCart(): CartContextValue {
  const ctx = React.useContext(CartContext)
  if (!ctx) {
    throw new Error("useCart must be used within a CartProvider")
  }
  return ctx
}
