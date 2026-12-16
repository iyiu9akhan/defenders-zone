import Image from "next/image"
import Link from "next/link"
import { ArrowUpRight, Globe, Mail, MessageCircle, Truck } from "lucide-react"
import { HomeLogoLink } from "@/components/header/navbar/brandLogo/HomeLogoLink"
import { siteConfig } from "@/config/site"
import { getActiveCategories } from "@/data/categories"
import { getProducts } from "@/lib/api"
import { getWhatsAppUrl } from "@/lib/whatsapp"

const SUPPORT_EMAIL = "support@defenderszone.com"
const GMAIL_COMPOSE_URL = `https://mail.google.com/mail/?view=cm&fs=1&to=${SUPPORT_EMAIL}&su=${encodeURIComponent(
  "Support request"
)}`

function FacebookIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-5 fill-current" aria-hidden="true">
      <path d="M13.5 22v-8.2h2.7l.4-3.2h-3.1V8.6c0-.9.3-1.6 1.6-1.6h1.7V4.1c-.3 0-1.3-.1-2.5-.1-2.4 0-4.1 1.5-4.1 4.2v2.4H7.5v3.2h2.7V22h3.3z" />
    </svg>
  )
}

const STORE_INFO = [
  {
    icon: Globe,
    title: "100% Online Store",
    shortTitle: "Online Store",
    text: "No showroom. Order from anywhere.",
  },
  {
    icon: Truck,
    title: "Nationwide Delivery",
    shortTitle: "Nationwide Delivery",
    text: "Delivered across Bangladesh.",
  },
  {
    icon: MessageCircle,
    title: "Order on WhatsApp",
    shortTitle: "WhatsApp Orders",
    text: "Pick, message and confirm.",
  },
]

const linkClass =
  "font-secondary inline-flex min-h-11 items-center text-sm font-normal text-white/75 transition-colors hover:text-white lg:min-h-9"

const contactRowClass =
  "group flex min-h-14 w-full items-center gap-3 rounded-xl border border-white/15 px-3 py-2 transition-colors hover:border-white/30 hover:bg-white/5"

export async function Footer() {
  const helpLinks = siteConfig.footerHelpLinks.filter((l) => l.enabled)
  const facebook = siteConfig.socialLinks.find((s) => s.platform === "facebook")
  const products = await getProducts().catch(() => [])
  const activeCategories = getActiveCategories(products)

  return (
    <footer id="contact" className="bg-ink text-white">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8 lg:py-12">
        <div className="grid grid-cols-2 gap-x-6 gap-y-8 lg:grid-cols-[1.2fr_0.8fr_0.8fr_1.4fr] lg:gap-x-10">
          {/* Logo */}
          <div className="col-span-2 space-y-4 lg:col-span-1">
            <HomeLogoLink className="inline-flex items-center gap-3">
              <span
                className="inline-flex shrink-0 items-center justify-center rounded-[10px] px-1 pt-2"
                style={{ backgroundColor: "#ffffff" }}
              >
                <Image
                  src="/images/brand-logo/brand-icon.png"
                  alt=""
                  width={40}
                  height={50}
                  className="h-9 w-auto"
                />
              </span>
              <span className="font-brand text-[26px] leading-none font-bold tracking-wider text-white uppercase sm:text-[29px]">
                {siteConfig.brandName}
              </span>
            </HomeLogoLink>
            <p className="max-w-sm text-sm leading-relaxed text-white/70">
              {siteConfig.tagline}
            </p>
          </div>

          {/* Categories */}
          <nav aria-label="Categories">
            <h2 className="text-sm font-bold tracking-wider uppercase">Categories</h2>
            <ul className="mt-3">
              {activeCategories.map((cat) => (
                <li key={cat.slug}>
                  <Link href={`/?category=${encodeURIComponent(cat.slug)}#products`} className={linkClass}>
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Help */}
          <nav aria-label="Help">
            <h2 className="text-sm font-bold tracking-wider uppercase">Help</h2>
            <ul className="mt-3">
              {helpLinks.map((link) => (
                <li key={link.label}>
                  <Link href={link.href} className={linkClass}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Store info: lg te left 3 column er niche khali jayga fill kore, mobile e sobar niche */}
          <ul
            aria-label="Store information"
            className="order-last col-span-2 grid grid-cols-3 divide-x divide-white/10 rounded-2xl border border-white/10 bg-white/5 lg:order-none lg:col-span-3 lg:col-start-1 lg:row-start-2 lg:self-stretch"
          >
            {STORE_INFO.map(({ icon: Icon, title, text, shortTitle }) => (
              <li
                key={title}
                className="flex flex-col items-center justify-center gap-2 px-2 py-4 text-center sm:flex-row sm:justify-start sm:gap-3 sm:px-4 sm:text-left xl:px-5"
              >
                <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg bg-white/10 text-white">
                  <Icon className="size-4.5" aria-hidden="true" />
                </span>
                <span className="min-w-0">
                  <span className="block text-[11px] leading-tight font-semibold text-white sm:text-sm">
                    <span className="sm:hidden">{shortTitle}</span>
                    <span className="hidden sm:inline">{title}</span>
                  </span>
                  <span className="font-secondary mt-0.5 hidden text-xs leading-snug font-normal text-white/55 sm:block">
                    {text}
                  </span>
                </span>
              </li>
            ))}
          </ul>

          {/* Order & Support */}
          <div className="col-span-2 lg:col-span-1 lg:col-start-4 lg:row-span-2 lg:row-start-1">
            <h2 className="text-sm font-bold tracking-wider uppercase">
              Order &amp; Support
            </h2>

            <div className="mt-4 flex max-w-md flex-col gap-3">
              <a
                href={getWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-brand px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-dark"
              >
                <MessageCircle className="size-5" />
                <span>WhatsApp {siteConfig.phoneDisplay}</span>
              </a>

              <a
                href={GMAIL_COMPOSE_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Email ${SUPPORT_EMAIL} via Gmail`}
                className={contactRowClass}
              >
                <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg bg-white/10 text-white">
                  <Mail className="size-4.5" aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="font-secondary block text-[11px] leading-tight font-normal text-white/55">
                    Email support
                  </span>
                  <span className="block text-[13px] leading-snug font-semibold text-white wrap-anywhere">
                    {SUPPORT_EMAIL}
                  </span>
                </span>
                <ArrowUpRight
                  className="size-4 shrink-0 text-white/40 transition-colors group-hover:text-white"
                  aria-hidden="true"
                />
              </a>

              {facebook && (
                <a
                  href={facebook.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={contactRowClass}
                >
                  <span
                    className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg text-white"
                    style={{ backgroundColor: "#1877F2" }}
                  >
                    <FacebookIcon />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="font-secondary block text-[11px] leading-tight font-normal text-white/55">
                      Follow us on
                    </span>
                    <span className="block text-sm font-semibold text-white">
                      Facebook
                    </span>
                  </span>
                  <ArrowUpRight
                    className="size-4 shrink-0 text-white/40 transition-colors group-hover:text-white"
                    aria-hidden="true"
                  />
                </a>
              )}
            </div>
          </div>
        </div>

        <div className="font-secondary mt-8 border-t border-white/10 pt-5 text-center text-xs font-normal text-white/60 sm:text-left">
          {siteConfig.copyright}
        </div>
      </div>
    </footer>
  )
}