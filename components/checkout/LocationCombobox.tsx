"use client"

import * as React from "react"
import { Combobox } from "@base-ui/react/combobox"
import { Check, ChevronsUpDown, Search } from "lucide-react"
import { cn } from "@/lib/utils"

export interface LocationComboboxOption {
  id: string
  name: string
}

interface LocationComboboxProps {
  id: string
  value: string
  options: readonly LocationComboboxOption[]
  placeholder: string
  searchPlaceholder?: string
  disabled?: boolean
  invalid?: boolean
  describedBy?: string
  onChange: (value: string) => void
}

function normalizeQuery(value: string): string {
  return value
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
}

// Searchable single-select used for Division, District and Upazila / Thana.
// The trigger shows the selection and the search input lives inside the popup.
export function LocationCombobox({
  id,
  value,
  options,
  placeholder,
  searchPlaceholder = "Search...",
  disabled = false,
  invalid = false,
  describedBy,
  onChange,
}: LocationComboboxProps) {
  const selected = React.useMemo(
    () => options.find((option) => option.name === value) ?? null,
    [options, value]
  )

  return (
    <Combobox.Root
      items={options}
      value={selected}
      onValueChange={(next) => onChange(next?.name ?? "")}
      itemToStringLabel={(item) => item.name}
      isItemEqualToValue={(item, current) => item.id === current.id}
      filter={(item, query) => {
        const normalized = normalizeQuery(query)
        return (
          normalized === "" || normalizeQuery(item.name).includes(normalized)
        )
      }}
      disabled={disabled}
    >
      <Combobox.Trigger
        id={id}
        disabled={disabled}
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        className={cn(
          "flex min-h-11 w-full cursor-pointer items-center justify-between gap-2 rounded-xl border border-border bg-white px-3.5 py-2.5 text-left font-secondary text-base text-ink transition-colors focus:border-brand focus:ring-2 focus:ring-brand/20 focus:outline-none disabled:cursor-not-allowed disabled:bg-[#FAFAFB] disabled:text-muted-foreground",
          invalid && "border-brand",
          !selected && "text-muted-foreground/70"
        )}
      >
        <span className="truncate">
          <Combobox.Value placeholder={placeholder} />
        </span>
        <ChevronsUpDown
          className="size-4 shrink-0 text-muted-foreground"
          aria-hidden="true"
        />
      </Combobox.Trigger>

      <Combobox.Portal>
        <Combobox.Positioner sideOffset={6} className="z-50 outline-none">
          <Combobox.Popup
            aria-label={placeholder}
            className="w-[var(--anchor-width)] max-w-[var(--available-width)] origin-[var(--transform-origin)] overflow-hidden rounded-xl border border-border bg-white shadow-lg transition-[scale,opacity] duration-100 data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0"
          >
            <div className="border-b border-border p-2">
              <div className="relative">
                <Search
                  className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                  aria-hidden="true"
                />
                <Combobox.Input
                  placeholder={searchPlaceholder}
                  className="min-h-10 w-full rounded-lg border border-border bg-white py-2 pr-3 pl-9 font-secondary text-base text-ink placeholder:text-muted-foreground/70 focus:border-brand focus:ring-2 focus:ring-brand/20 focus:outline-none"
                />
              </div>
            </div>

            <Combobox.Empty className="px-3.5 py-4 font-secondary text-sm text-muted-foreground">
              No matching location found.
            </Combobox.Empty>

            <Combobox.List className="max-h-60 overflow-y-auto overscroll-contain p-1">
              {(item: LocationComboboxOption) => (
                <Combobox.Item
                  key={item.id}
                  value={item}
                  className="flex min-h-10 cursor-pointer items-center justify-between gap-2 rounded-lg px-3 py-2 font-secondary text-sm text-ink outline-none select-none data-highlighted:bg-[#F4F4F6] data-selected:font-semibold data-selected:text-brand"
                >
                  <span className="truncate">{item.name}</span>
                  <Combobox.ItemIndicator className="shrink-0 text-brand">
                    <Check className="size-4" aria-hidden="true" />
                  </Combobox.ItemIndicator>
                </Combobox.Item>
              )}
            </Combobox.List>
          </Combobox.Popup>
        </Combobox.Positioner>
      </Combobox.Portal>
    </Combobox.Root>
  )
}
