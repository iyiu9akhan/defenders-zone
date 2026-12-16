import type { Metadata } from "next"
import { OrderSuccessView } from "@/components/checkout/OrderSuccessView"
import { siteConfig } from "@/config/site"

export const metadata: Metadata = {
  title: `Order Placed | ${siteConfig.brandName}`,
  robots: { index: false, follow: false },
}

export default function OrderSuccessPage() {
  return <OrderSuccessView />
}
