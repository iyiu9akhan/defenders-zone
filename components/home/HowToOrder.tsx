import { ShoppingBag, SlidersHorizontal, Truck } from "lucide-react"
import { siteConfig } from "@/config/site"

const stepIcons = [SlidersHorizontal, ShoppingBag, Truck] as const

// Three-step ordering guide shown on the home page
export function HowToOrder() {
  return (
    <section
      id="how-to-order"
      className="scroll-mt-24 border-t border-border bg-[#FAFAFB]"
    >
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="max-w-xl">
          <h2 className="text-xl font-bold tracking-tight text-ink sm:text-2xl">
            How to order
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Pick your pair, place your order, and we will verify and deliver.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
          {siteConfig.howToOrderSteps.map((item, idx) => {
            const Icon = stepIcons[idx]
            return (
              <div
                key={item.step}
                className="flex flex-col gap-3 rounded-2xl border border-border bg-white p-6"
              >
                <div className="flex items-center justify-between">
                  <div className="flex size-11 items-center justify-center rounded-xl bg-brand-soft text-brand">
                    <Icon className="size-5" aria-hidden="true" />
                  </div>
                  <span className="text-xs font-semibold tracking-widest text-muted-foreground">
                    STEP {item.step}
                  </span>
                </div>
                <h3 className="text-base font-semibold text-ink">{item.title}</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {item.description}
                </p>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
