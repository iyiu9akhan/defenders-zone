"use client"

import * as React from "react"
import Link from "next/link"
import { CheckCircle2, X } from "lucide-react"

interface ToastOptions {
  title: string
  description?: string
  actionLabel?: string
  actionHref?: string
}

interface ToastRecord extends ToastOptions {
  id: number
}

interface ToastContextValue {
  showToast: (options: ToastOptions) => void
}

const ToastContext = React.createContext<ToastContextValue | null>(null)
const TOAST_DURATION_MS = 3500

// Lightweight dependency-free toast provider for cart and order feedback
export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = React.useState<ToastRecord[]>([])
  const nextIdRef = React.useRef(1)

  const dismissToast = React.useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const showToast = React.useCallback(
    (options: ToastOptions) => {
      const id = nextIdRef.current++
      setToasts((prev) => [...prev.slice(-2), { ...options, id }])
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id))
      }, TOAST_DURATION_MS)
    },
    []
  )

  const value = React.useMemo(() => ({ showToast }), [showToast])

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        aria-live="polite"
        aria-atomic="true"
        className="pointer-events-none fixed top-4 left-1/2 z-50 flex w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 flex-col gap-2"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            role="status"
            className="pointer-events-auto flex items-start gap-3 rounded-2xl border border-border bg-white p-3.5 shadow-lg"
          >
            <CheckCircle2
              className="mt-0.5 size-5 shrink-0 text-brand"
              aria-hidden="true"
            />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-ink">{toast.title}</p>
              {toast.description && (
                <p className="font-secondary mt-0.5 text-xs text-muted-foreground">
                  {toast.description}
                </p>
              )}
              {toast.actionLabel && toast.actionHref && (
                <Link
                  href={toast.actionHref}
                  onClick={() => dismissToast(toast.id)}
                  className="mt-1.5 inline-block text-xs font-semibold text-brand underline-offset-4 hover:underline"
                >
                  {toast.actionLabel}
                </Link>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
              className="-mt-1 -mr-1 inline-flex size-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-ink"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

// Hook to trigger toast notifications from client components
export function useToast(): ToastContextValue {
  const ctx = React.useContext(ToastContext)
  if (!ctx) {
    throw new Error("useToast must be used within a ToastProvider")
  }
  return ctx
}
