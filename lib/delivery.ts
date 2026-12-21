import { siteConfig } from "@/config/site"
import {
  BD_DIVISIONS,
  type DistrictOption,
  type DivisionOption,
  type UpazilaOption,
} from "@/data/bd-locations"
import type { DeliveryArea } from "@/types"

// All divisions in display order. The checkout cascading dropdowns use this
// same tree, so a value that reaches resolveDeliveryArea is always canonical.
export const DIVISIONS: DivisionOption[] = BD_DIVISIONS

export function getDistricts(divisionName: string): DistrictOption[] {
  return (
    BD_DIVISIONS.find((division) => division.name === divisionName)
      ?.districts ?? []
  )
}

export function getUpazilas(
  divisionName: string,
  districtName: string
): UpazilaOption[] {
  return (
    getDistricts(divisionName).find(
      (district) => district.name === districtName
    )?.upazilas ?? []
  )
}

// Dhaka district upazilas/thanas that are outside Dhaka City Corporation
// (DNCC + DSCC), so they use the outside-Dhaka home delivery charge even
// though they are in Dhaka district.
const OUTSIDE_DHAKA_CITY_AREAS = [
  "savar",
  "dhamrai",
  "keraniganj",
  "nawabganj",
  "dohar",
  "ashulia",
] as const

// Lowercase, drop punctuation and generic qualifiers, collapse spaces.
const LOCATION_QUALIFIERS =
  /\b(upazila|thana|city|corporation|municipality|model|metropolitan|metro|north|south|east|west|central|new|old)\b/g

function normalizeLocation(value: string): string {
  return value
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(LOCATION_QUALIFIERS, " ")
    .replace(/\s+/g, " ")
    .trim()
}

function findByName<T extends { name: string }>(
  items: readonly T[],
  name: string
): T | null {
  const target = normalizeLocation(name)
  if (!target) return null
  return items.find((item) => normalizeLocation(item.name) === target) ?? null
}

// Detect the home delivery area from Division + District + Upazila/Thana.
// Returns null when the location is incomplete or not in the dataset, so the
// caller never applies a delivery charge to an address it cannot understand.
export function resolveDeliveryArea(
  division: string,
  district: string,
  upazila: string
): DeliveryArea | null {
  const divisionEntry = findByName(BD_DIVISIONS, division)
  if (!divisionEntry) return null

  const districtEntry = findByName(divisionEntry.districts, district)
  if (!districtEntry) return null

  const upazilaEntry = findByName(districtEntry.upazilas, upazila)
  if (!upazilaEntry) return null

  // Only Dhaka City Corporation areas (DNCC + DSCC) are "inside Dhaka".
  if (divisionEntry.name !== "Dhaka" || districtEntry.name !== "Dhaka") {
    return "outside-dhaka"
  }

  const normalizedUpazila = normalizeLocation(upazilaEntry.name)
  const isOutsideCity = OUTSIDE_DHAKA_CITY_AREAS.some(
    (name) => normalizedUpazila === name
  )

  return isOutsideCity ? "outside-dhaka" : "inside-dhaka"
}

export function getDeliveryCharge(area: DeliveryArea): number {
  return area === "inside-dhaka"
    ? siteConfig.deliveryCharges.insideDhaka
    : siteConfig.deliveryCharges.outsideDhaka
}

// Clear label used in the checkout summary and on the order success page.
export function getHomeDeliveryLabel(area: DeliveryArea | null): string {
  if (area === "inside-dhaka") return "Home Delivery – Inside Dhaka"
  if (area === "outside-dhaka") return "Home Delivery – Outside Dhaka"
  return "Home Delivery"
}
