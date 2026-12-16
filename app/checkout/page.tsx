import type { Metadata } from "next"
import { CheckoutForm } from "@/components/checkout/CheckoutForm"
import { siteConfig } from "@/config/site"

export const metadata: Metadata = {
  title: `Checkout | ${siteConfig.brandName}`,
  robots: { index: false, follow: false },
}

export default function CheckoutPage() {
  return <CheckoutForm />
}
