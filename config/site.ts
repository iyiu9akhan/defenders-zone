import type { NavLinkItem } from "@/types"

export const siteConfig = {
  brandName: "Defenders Zone",
  siteUrl: "https://defenderszone.com",
  tagline:
    "Built for daily strides - breathable, cushioned socks delivered across Bangladesh.",
  whatsappNumber: "8801837030296",
  phoneDisplay: "01837030296",
  copyright: `© ${new Date().getFullYear()} Defenders Zone. All rights reserved.`,
  navLinks: [
    { label: "All products", href: "/#products", enabled: true },
    { label: "How to order", href: "/#how-to-order", enabled: true },
    { label: "Contact", href: "#contact", enabled: true },
    { label: "About us", href: "/#about", enabled: false },
    { label: "FAQ", href: "/#faq", enabled: false },
    { label: "Order tracking", href: "/#order-tracking", enabled: false },
  ] satisfies NavLinkItem[],
  footerHelpLinks: [
    { label: "All products", href: "/#products", enabled: true },
    { label: "How to order", href: "/#how-to-order", enabled: true },
    { label: "About us", href: "/#about", enabled: false },
    { label: "FAQ", href: "/#faq", enabled: false },
    { label: "Order tracking", href: "/#order-tracking", enabled: false },
  ] satisfies NavLinkItem[],
  socialLinks: [
    {
      label: "Facebook",
      platform: "facebook",
      href: "https://www.facebook.com/profile.php?id=61572081826873",
    },
  ] as const,
  howToOrderSteps: [
   {
    step: "01",
    title: "Check stock, color & size",
    description:
      "Browse the socks collection and check whether your preferred stock, color, and size are available.",
  },
  {
    step: "02",
    title: "Message & confirm on WhatsApp",
    description:
      "Tap the WhatsApp button to open chat, send your details, and confirm your order with us.",
  },
  {
    step: "03",
    title: "Final confirmation & delivery",
    description:
      "Once your order is finalized and confirmed, we dispatch your socks for delivery.",
  },
  ] as const,
  deliveryInfo: [
    {
      label: "How to order",
      value:
        "Tap Order on WhatsApp on any product page and share your color, size, and quantity.",
    },
    {
      label: "Delivery area",
      value: "Across Bangladesh",
    },
    {
      label: "Delivery charge",
      value: "Confirmed on WhatsApp",
    },
    {
      label: "Delivery time",
      value: "Confirmed on WhatsApp",
    },
  ] as const,
}
