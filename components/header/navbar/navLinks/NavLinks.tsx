import Link from "next/link"
import { siteConfig } from "@/config/site"
import { cn } from "@/lib/utils"

interface NavLinksProps {
  orientation?: "horizontal" | "vertical"
  onLinkClick?: () => void
}

const NavLinks = ({
  orientation = "horizontal",
  onLinkClick,
}: NavLinksProps) => {
  const enabledLinks = siteConfig.navLinks.filter((link) => link.enabled)

  return (
    <nav
      aria-label="Primary navigation"
      className={cn(
        orientation === "horizontal"
          ? "flex items-center gap-6"
          : "flex flex-col gap-1"
      )}
    >
      {enabledLinks.map((link) => (
        <Link
          key={link.label}
          href={link.href}
          onClick={onLinkClick}
          className={cn(
            "inline-flex min-h-11 items-center text-sm font-semibold text-ink transition-colors hover:text-brand",
            orientation === "vertical" && "rounded-lg px-3 hover:bg-muted"
          )}
        >
          {link.label}
        </Link>
      ))}
    </nav>
  )
}

export default NavLinks
