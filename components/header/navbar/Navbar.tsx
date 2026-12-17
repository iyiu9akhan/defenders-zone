"use client"

import * as React from "react"
import { Menu, MessageCircle } from "lucide-react"
import TopBar from "@/components/header/topbar/TopBar"
import BrandLogo from "@/components/header/navbar/brandLogo/BrandLogo"
import NavLinks from "@/components/header/navbar/navLinks/NavLinks"
import { CartLink } from "@/components/header/navbar/navBtn/CartLink"
import NavBtn from "@/components/header/navbar/navBtn/NavBtn"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { siteConfig } from "@/config/site"
import { getWhatsAppUrl } from "@/lib/whatsapp"

const Navbar = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false)

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-white/95 backdrop-blur supports-backdrop-filter:bg-white/85">
      <TopBar />
      <div className="mx-auto grid h-16 max-w-7xl grid-cols-[auto_1fr_auto] items-center gap-1 px-2.5 sm:px-6 md:flex md:justify-between md:gap-4 lg:px-8">
        {/* Left: Mobile Menu Trigger */}
        <div className="flex items-center md:hidden">
          <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
            <SheetTrigger
              aria-label="Open menu"
              className="inline-flex size-9 items-center justify-center rounded-xl text-ink transition-colors hover:bg-muted sm:size-11"
            >
              <Menu className="size-5" />
            </SheetTrigger>
            <SheetContent side="left" className="w-[82vw] max-w-xs bg-white p-0">
              <SheetHeader className="border-b border-border px-4 py-3">
                <SheetTitle>
                  <BrandLogo onClick={() => setMobileMenuOpen(false)} />
                </SheetTitle>
              </SheetHeader>
              <div className="flex flex-1 flex-col justify-between p-4">
                <NavLinks
                  orientation="vertical"
                  onLinkClick={() => setMobileMenuOpen(false)}
                />
                <div className="border-t border-border pt-4">
                  <a
                    href={getWhatsAppUrl()}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setMobileMenuOpen(false)}
                    className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-dark"
                  >
                    <MessageCircle className="size-4" />
                    <span>WhatsApp {siteConfig.phoneDisplay}</span>
                  </a>
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>

        {/* Center on mobile, Left on desktop */}
        <div className="flex min-w-0 justify-center md:justify-start">
          <div className="origin-center scale-[0.76] sm:scale-95 md:origin-left md:scale-100">
            <BrandLogo />
          </div>
        </div>

        {/* Desktop Nav Links */}
        <div className="hidden md:block">
          <NavLinks orientation="horizontal" />
        </div>

        {/* Right: Cart & Action Buttons */}
        <div className="flex shrink-0 items-center justify-end gap-1 sm:gap-2">
          <CartLink />
          <NavBtn />
        </div>
      </div>
    </header>
  )
}

export default Navbar