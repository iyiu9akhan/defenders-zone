import { MessageCircle } from "lucide-react"
import { buildGeneralChatMessage, getWhatsAppUrl } from "@/lib/whatsapp"

const NavBtn = () => {
  const href = getWhatsAppUrl(buildGeneralChatMessage())

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp"
      className="inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-xl bg-brand px-3 text-sm font-semibold text-white transition-colors hover:bg-brand-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 sm:px-4"
    >
      <MessageCircle className="size-5 shrink-0" />
      <span className="hidden sm:inline">Chat on WhatsApp</span>
    </a>
  )
}

export default NavBtn
