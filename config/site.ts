import type { NavLinkItem } from "@/types"

// DEMO values in BDT. The owner will change these after confirming the real charges.
// Keep in sync with the server file src/config/delivery.ts (the server is the source of truth).
const deliveryCharges = { insideDhaka: 80, outsideDhaka: 150 } as const

export const siteConfig = {
  brandName: "Defenders Zone",
  siteUrl: "https://defenderszone.com",
  tagline:
    "Built for daily strides - breathable, cushioned socks delivered across Bangladesh.",
  whatsappNumber: "8801837030296",
  phoneDisplay: "01837030296",
  deliveryCharges,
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
      title: "Choose color and size",
      description:
        "Browse the socks collection and pick your preferred color and length.",
    },
    {
      step: "02",
      title: "Add to cart or Order now",
      description:
        "Add pairs to your cart or tap Order now and fill in your delivery details.",
    },
    {
      step: "03",
      title: "Verify and deliver",
      description:
        "We contact you to verify your order, then we deliver straight to your door.",
    },
  ] as const,
  deliveryInfo: [
    {
      label: "How to order",
      value:
        "Choose your color and size, add to cart or tap Order now, and submit your delivery details.",
    },
    {
      label: "Delivery area",
      value: "Across Bangladesh",
    },
    {
      label: "Delivery charge",
      value: `Inside Dhaka city ৳${deliveryCharges.insideDhaka}, Outside Dhaka ৳${deliveryCharges.outsideDhaka}`,
    },
    {
      label: "Delivery time",
      value: "Confirmed when we contact you",
    },
  ] as const,
}
