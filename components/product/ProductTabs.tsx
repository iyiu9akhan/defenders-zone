"use client"

import * as React from "react"
import { ChevronDown } from "lucide-react"
import { siteConfig } from "@/config/site"
import { sizeGuideRows } from "@/data/size-guide"
import { cn } from "@/lib/utils"
import type { Product } from "@/types"

interface ProductTabsProps {
  product: Product
}

type InfoSectionKey = "description" | "size-guide" | "delivery"

const sections: { key: InfoSectionKey; label: string }[] = [
  { key: "description", label: "Description" },
  { key: "size-guide", label: "Size guide" },
  { key: "delivery", label: "Delivery" },
]

function DescriptionContent({ product }: { product: Product }) {
  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-12 md:gap-10">
      <div className="space-y-4 md:col-span-7">
        <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
          {product.description}
        </p>
        {product.features.length > 0 && (
          <ul className="space-y-2 text-sm text-ink">
            {product.features.map((feature) => (
              <li key={feature} className="flex items-start gap-2.5">
                <span
                  aria-hidden="true"
                  className="mt-2 size-1.5 shrink-0 rounded-full bg-brand"
                />
                <span>{feature}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="md:col-span-5">
        <dl className="divide-y divide-border border-y border-border text-sm">
          <div className="grid grid-cols-3 gap-4 py-3">
            <dt className="font-semibold text-ink">Fabric</dt>
            <dd className="col-span-2 text-muted-foreground">{product.fabric}</dd>
          </div>
          <div className="grid grid-cols-3 gap-4 py-3">
            <dt className="font-semibold text-ink">Care</dt>
            <dd className="col-span-2 text-muted-foreground">{product.care}</dd>
          </div>
        </dl>
      </div>
    </div>
  )
}

function SizeGuideContent() {
  return (
    <div className="overflow-x-auto rounded-xl border border-border">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-border bg-[#FAFAFB] text-ink">
          <tr>
            <th className="px-4 py-3 font-semibold">Size</th>
            <th className="px-4 py-3 font-semibold">EU size</th>
            <th className="px-4 py-3 font-semibold">Foot length in cm</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border text-muted-foreground">
          {sizeGuideRows.map((row) => (
            <tr key={row.size}>
              <td className="px-4 py-3 font-semibold text-ink">{row.size}</td>
              <td className="px-4 py-3">{row.euSize}</td>
              <td className="px-4 py-3">{row.footLengthCm}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function DeliveryContent() {
  return (
    <dl className="divide-y divide-border border-y border-border text-sm">
      {siteConfig.deliveryInfo.map((row) => (
        <div key={row.label} className="grid grid-cols-1 gap-1 py-3 sm:grid-cols-3 sm:gap-4">
          <dt className="font-semibold text-ink">{row.label}</dt>
          <dd className="text-muted-foreground sm:col-span-2">{row.value}</dd>
        </div>
      ))}
    </dl>
  )
}

export function ProductTabs({ product }: ProductTabsProps) {
  const [activeTab, setActiveTab] = React.useState<InfoSectionKey>("description")
  const [openAccordion, setOpenAccordion] =
    React.useState<InfoSectionKey | null>("description")

  function renderContent(key: InfoSectionKey) {
    if (key === "description") return <DescriptionContent product={product} />
    if (key === "size-guide") return <SizeGuideContent />
    return <DeliveryContent />
  }

  return (
    <div>
      {/* Desktop: left-aligned tabs with single 2px brand underline, no box */}
      <div className="hidden md:block">
        <div
          role="tablist"
          aria-label="Product information"
          className="flex justify-start gap-8 border-b border-border"
        >
          {sections.map((section) => {
            const active = activeTab === section.key
            return (
              <button
                key={section.key}
                type="button"
                role="tab"
                id={`tab-${section.key}`}
                aria-selected={active}
                aria-controls={`panel-${section.key}`}
                onClick={() => setActiveTab(section.key)}
                className={cn(
                  "-mb-px min-h-11 border-b-2 px-0.5 pb-3 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2",
                  active
                    ? "border-brand text-brand"
                    : "border-transparent text-muted-foreground hover:text-ink"
                )}
              >
                {section.label}
              </button>
            )
          })}
        </div>

        <div
          role="tabpanel"
          id={`panel-${activeTab}`}
          aria-labelledby={`tab-${activeTab}`}
          className="pt-6"
        >
          {renderContent(activeTab)}
        </div>
      </div>

      {/* Phone: accordion with Description open by default */}
      <div className="divide-y divide-border border-y border-border md:hidden">
        {sections.map((section) => {
          const isOpen = openAccordion === section.key
          return (
            <div key={section.key}>
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={`accordion-${section.key}`}
                onClick={() =>
                  setOpenAccordion(isOpen ? null : section.key)
                }
                className="flex min-h-12 w-full items-center justify-between py-3 text-left text-sm font-semibold text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-inset"
              >
                <span>{section.label}</span>
                <ChevronDown
                  className={cn(
                    "size-4 text-muted-foreground transition-transform duration-200",
                    isOpen && "rotate-180 text-brand"
                  )}
                />
              </button>
              {isOpen && (
                <div id={`accordion-${section.key}`} className="pb-5 pt-1">
                  {renderContent(section.key)}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
