import type { Metadata } from "next"
import {
  Barlow_Condensed,
  DM_Sans,
  Hind_Siliguri,
  Quicksand,
} from "next/font/google"

import "./globals.css"
import { CartProvider } from "@/components/cart/CartProvider"
import { Footer } from "@/components/footer/Footer"
import Navbar from "@/components/header/navbar/Navbar"
import { ScrollToTop } from "@/components/scroll/ScrollToTop"
import { ThemeProvider } from "@/components/theme-provider"
import { ToastProvider } from "@/components/ui/ToastProvider"
import { siteConfig } from "@/config/site"
import { cn } from "@/lib/utils"

const quicksand = Quicksand({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-quicksand",
  display: "swap",
})

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-dm-sans",
  display: "swap",
})

const brandFont = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["700"],
  variable: "--font-barlow",
  display: "swap",
})

const hindSiliguri = Hind_Siliguri({
  subsets: ["bengali", "latin"],
  weight: ["700"],
  variable: "--font-bangla",
  display: "swap",
})

export const metadata: Metadata = {
  title: `${siteConfig.brandName} | Everyday & Performance Socks`,
  description: siteConfig.tagline,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn(
        "antialiased",
        quicksand.variable,
        dmSans.variable,
        brandFont.variable,
        hindSiliguri.variable
      )}
    >
      <body className="flex min-h-screen flex-col bg-white text-ink">
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          forcedTheme="light"
          enableSystem={false}
        >
          <CartProvider>
            <ToastProvider>
              <ScrollToTop />
              <Navbar />
              <main className="flex-1">{children}</main>
              <Footer />
            </ToastProvider>
          </CartProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
