import Image from "next/image"
import { HomeLogoLink } from "@/components/header/navbar/brandLogo/HomeLogoLink"
import { siteConfig } from "@/config/site"
import { cn } from "@/lib/utils"

interface BrandLogoProps {
  inverted?: boolean
  onClick?: () => void
  className?: string
}

const BrandLogo = ({
  inverted = false,
  onClick,
  className,
}: BrandLogoProps) => {
  return (
    <HomeLogoLink
      onClick={onClick}
      className={cn(
        "inline-flex min-h-11 items-center gap-2 text-lg font-bold tracking-tight whitespace-nowrap",
        inverted ? "text-white" : "text-ink",
        className
      )}
    >
      <Image
        src="/images/brand-logo/brand-icon.png"
        alt=""
        width={40}
        height={50}
        priority
        className="h-11 w-auto shrink-0 mr-1"
      />
      <span className="font-brand text-[26px] leading-none font-bold tracking-wider uppercase">
        {siteConfig.brandName}
      </span>
    </HomeLogoLink>
  )
}

export default BrandLogo
