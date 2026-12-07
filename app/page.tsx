import Navbar from "@/components/header/navbar/Navbar"
import type { Metadata } from "next"
// import ComingSoon from "@/components/ui/coming-soon/ComingSoon"

export const metadata: Metadata = {
  title: "Defenders Zone | Coming soon",
  description:
    "Defenders Zone is launching soon. Leave your email and we'll tell you the day we open.",
}

export default function Page() {
  return (
    <div className="max-w-7xl mx-auto">
      <Navbar />
    </div>
  )
}
