import { siteConfig } from "@/config/site"
import { buildSupportMessage, getWhatsAppUrl } from "@/lib/whatsapp"

const FACEBOOK_URL = "https://www.facebook.com/profile.php?id=61572081826873"

function WhatsAppIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="size-3.5 shrink-0 fill-current text-brand"
      aria-hidden="true"
    >
      <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.8 14.2c-.2.7-1.4 1.3-2 1.4-.5.1-1.2.1-2-.1-.5-.2-1.1-.4-1.9-.7-3.3-1.4-5.4-4.8-5.6-5-.2-.2-1.3-1.8-1.3-3.4s.8-2.4 1.1-2.7c.3-.3.7-.4.9-.4h.7c.2 0 .5-.1.8.6.3.7 1 2.4 1.1 2.6.1.2.1.4 0 .6-.1.2-.2.4-.4.6-.2.2-.3.4-.5.6-.2.2-.4.4-.2.7.2.4 1 1.6 2.1 2.6 1.5 1.3 2.7 1.7 3.1 1.9.4.2.6.1.8-.1.2-.3 1-1.1 1.2-1.5.2-.4.5-.3.8-.2.4.1 2.2 1 2.6 1.2.4.2.6.3.7.5.1.2.1.9-.1 1.6z" />
    </svg>
  )
}

function FacebookIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="size-3.5 shrink-0 fill-current text-brand"
      aria-hidden="true"
    >
      <path d="M13.5 22v-8.2h2.7l.4-3.2h-3.1V8.6c0-.9.3-1.6 1.6-1.6h1.7V4.1c-.3 0-1.3-.1-2.5-.1-2.4 0-4.1 1.5-4.1 4.2v2.4H7.5v3.2h2.7V22h3.3z" />
    </svg>
  )
}

const TopBar = () => {
  return (
    <div className="hidden bg-ink text-white md:block">
      <div className="mx-auto flex h-8 max-w-7xl items-center justify-between gap-4 px-4 text-xs sm:px-6 lg:px-8">
        <span className="font-secondary truncate font-normal text-white/75">
          Breathable everyday &amp; performance socks
        </span>

        <div className="flex shrink-0 items-center gap-3">
          <a
            href={getWhatsAppUrl(buildSupportMessage())}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Chat with Defenders Zone support on WhatsApp"
            className="font-secondary inline-flex items-center gap-1.5 rounded font-medium text-white/90 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-1 focus-visible:ring-offset-ink"
          >
            <span>Need support?</span>
            <WhatsAppIcon />
            <span>{siteConfig.phoneDisplay}</span>
          </a>

          <span aria-hidden="true" className="h-3 w-px bg-white/20" />

          <a
            href={FACEBOOK_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Defenders Zone on Facebook"
            className="font-secondary inline-flex items-center gap-1.5 rounded font-medium text-white/90 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-1 focus-visible:ring-offset-ink"
          >
            <span className="hidden sm:inline">Follow us</span>
            <FacebookIcon />
          </a>
        </div>
      </div>
    </div>
  )
}

export default TopBar
