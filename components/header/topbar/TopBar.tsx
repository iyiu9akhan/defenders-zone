import { PhoneCall } from "lucide-react"
import { siteConfig } from "@/config/site"
import { getWhatsAppUrl } from "@/lib/whatsapp"

const TopBar = () => {
  return (
    <div className="hidden bg-ink text-white md:block">
      <div className="mx-auto flex h-8 max-w-7xl items-center justify-between px-4 text-xs sm:px-6 lg:px-8">
        <span className="text-white/75">
          Breathable everyday &amp; performance socks
        </span>
        <a
          href={getWhatsAppUrl()}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 font-medium text-white/90 transition-colors hover:text-white"
        >
          <PhoneCall className="size-3.5 text-brand" />
          <span>Need help? WhatsApp {siteConfig.phoneDisplay}</span>
        </a>
      </div>
    </div>
  )
}

export default TopBar
