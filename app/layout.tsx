import type { Metadata } from "next"
import { Geist_Mono, Quicksand } from "next/font/google"
import { Barlow_Condensed } from "next/font/google"

import "./globals.css"
import { Footer } from "@/components/footer/Footer"
import Navbar from "@/components/header/navbar/Navbar"
import { ThemeProvider } from "@/components/theme-provider"
import { siteConfig } from "@/config/site"
import { cn } from "@/lib/utils"

const quicksand = Quicksand({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-quicksand",
})

const fontMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
})

const brandFont = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-barlow",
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
        fontMono.variable,
        brandFont.variable
      )}
    >
      <body className="flex min-h-screen flex-col bg-white text-ink">
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          forcedTheme="light"
          enableSystem={false}
        >
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
        </ThemeProvider>
      </body>
    </html>
  )
}
