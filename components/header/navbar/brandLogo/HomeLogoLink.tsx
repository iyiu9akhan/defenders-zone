"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"

interface HomeLogoLinkProps {
  onClick?: () => void
  className?: string
  children: React.ReactNode
}

export function HomeLogoLink({
  onClick,
  className,
  children,
}: HomeLogoLinkProps) {
  const pathname = usePathname()

  function handleClick(event: React.MouseEvent<HTMLAnchorElement>) {
    if (pathname === "/") {
      event.preventDefault()
      if (window.location.hash) {
        window.history.replaceState(
          null,
          "",
          window.location.pathname + window.location.search
        )
      }
      window.scrollTo({ top: 0, left: 0, behavior: "smooth" })
    }
    onClick?.()
  }

  return (
    <Link href="/" onClick={handleClick} className={className}>
      {children}
    </Link>
  )
}
