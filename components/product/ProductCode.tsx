import { cn } from "@/lib/utils"

interface ProductCodeProps {
  code: string
  className?: string
}

export function ProductCode({ code, className }: ProductCodeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 rounded-full border border-border bg-white px-3 py-1 text-xs leading-none",
        className
      )}
    >
      <span className="text-[10px] font-semibold tracking-wider text-muted-foreground uppercase">
        CODE: 
      </span>
      <span aria-hidden="true" className="h-3 w-px bg-border" />
      <span className="font-semibold tracking-wide text-ink"> {code}</span>
    </span>
  )
}
