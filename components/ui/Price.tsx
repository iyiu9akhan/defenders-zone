import { cn } from "@/lib/utils"

interface PriceProps {
  amount: number
  className?: string
}

export function Price({ amount, className }: PriceProps) {
  const formatted = amount.toLocaleString("en-US")

  return (
    <span
      className={cn(
        "font-taka inline-flex items-baseline gap-[0.15em] font-bold tabular-nums",
        className
      )}
      style={{ color: "var(--brand)" }}
    >
      <span className="text-[1.25em] leading-none font-bold align-baseline">
        ৳
      </span>
      <span className="text-[1em] leading-none font-bold align-baseline">
        {formatted}
      </span>
    </span>
  )
}
