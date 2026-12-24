import {
  SERVER_LOCATION_ALIASES,
  getServerLocationName,
} from "@/data/server-location-aliases"
import {
  DIVISIONS,
  getDeliveryCharge,
  getDistricts,
  getUpazilas,
  resolveDeliveryArea,
} from "@/lib/delivery"

let failures = 0

function check(label: string, actual: unknown, expected: unknown) {
  const ok = JSON.stringify(actual) === JSON.stringify(expected)
  if (!ok) failures += 1
  console.log(
    `${ok ? "PASS" : "FAIL"}  ${label} -> ${JSON.stringify(actual)}${ok ? "" : ` (expected ${JSON.stringify(expected)})`}`
  )
}

function area(division: string, district: string, upazila: string) {
  const resolved = resolveDeliveryArea(division, district, upazila)
  return {
    area: resolved,
    charge: resolved ? getDeliveryCharge(resolved) : null,
  }
}

console.log("--- Dataset integrity ---")
check("8 divisions", DIVISIONS.length, 8)
check(
  "64 districts",
  DIVISIONS.reduce((n, d) => n + d.districts.length, 0),
  64
)
check(
  "546 upazilas/thanas",
  DIVISIONS.reduce(
    (n, d) => n + d.districts.reduce((m, x) => m + x.upazilas.length, 0),
    0
  ),
  546
)
const ids = new Set<string>()
let duplicateIds = 0
for (const div of DIVISIONS)
  for (const dist of div.districts)
    for (const up of dist.upazilas) {
      if (ids.has(up.id)) duplicateIds += 1
      ids.add(up.id)
    }
check("no duplicate upazila IDs", duplicateIds, 0)
check("Dhaka division has 13 districts", getDistricts("Dhaka").length, 13)
check("Dhaka district upazila count", getUpazilas("Dhaka", "Dhaka").length, 56)
check(
  "Cox's Bazar has 9 upazilas",
  getUpazilas("Chattogram", "Cox's Bazar").length,
  9
)

console.log("\n--- Server location aliases ---")
const knownLocationPaths = new Set<string>()
for (const division of DIVISIONS)
  for (const district of division.districts)
    for (const upazila of district.upazilas)
      knownLocationPaths.add(`${district.name}::${upazila.name}`)
check(
  "every server alias points at a known location",
  Object.keys(SERVER_LOCATION_ALIASES).filter(
    (key) => !knownLocationPaths.has(key)
  ),
  []
)
check(
  "Kishoreganj > Austagram maps to Astagram",
  getServerLocationName("Kishoreganj", "Austagram"),
  "Astagram"
)
check(
  "Kishoreganj > Bhairab maps to Vairab",
  getServerLocationName("Kishoreganj", "Bhairab"),
  "Vairab"
)
check(
  "unmapped location is unchanged",
  getServerLocationName("Dhaka", "Mirpur"),
  "Mirpur"
)

console.log("\n--- Delivery classification ---")
check("Dhaka > Dhaka > Mirpur", area("Dhaka", "Dhaka", "Mirpur"), {
  area: "inside-dhaka",
  charge: 70,
})
check("Dhaka > Dhaka > Savar", area("Dhaka", "Dhaka", "Savar"), {
  area: "outside-dhaka",
  charge: 120,
})
check("Dhaka > Dhaka > Keraniganj", area("Dhaka", "Dhaka", "Keraniganj"), {
  area: "outside-dhaka",
  charge: 120,
})
check(
  "Chattogram > Cox's Bazar > Ramu",
  area("Chattogram", "Cox's Bazar", "Ramu"),
  {
    area: "outside-dhaka",
    charge: 120,
  }
)
check("Dhaka > Dhaka > Ashulia", area("Dhaka", "Dhaka", "Ashulia"), {
  area: "outside-dhaka",
  charge: 120,
})
check("Dhaka > Dhaka > Dohar", area("Dhaka", "Dhaka", "Dohar"), {
  area: "outside-dhaka",
  charge: 120,
})
check("Dhaka > Dhaka > Nawabganj", area("Dhaka", "Dhaka", "Nawabganj"), {
  area: "outside-dhaka",
  charge: 120,
})
check("Dhaka > Dhaka > Dhamrai", area("Dhaka", "Dhaka", "Dhamrai"), {
  area: "outside-dhaka",
  charge: 120,
})
check("Dhaka > Dhaka > Uttara East", area("Dhaka", "Dhaka", "Uttara East"), {
  area: "inside-dhaka",
  charge: 70,
})
check(
  "Dhaka > Dhaka > Mirpur Model (qualifier)",
  area("Dhaka", "Dhaka", "Mirpur Model"),
  {
    area: "inside-dhaka",
    charge: 70,
  }
)
check(
  "Dhaka > Gazipur > Gazipur Sadar",
  area("Dhaka", "Gazipur", "Gazipur Sadar"),
  {
    area: "outside-dhaka",
    charge: 120,
  }
)
check("Khulna > Khulna > Dumuria", area("Khulna", "Khulna", "Dumuria"), {
  area: "outside-dhaka",
  charge: 120,
})
check(
  "Dhaka > Kishoreganj > Austagram",
  area("Dhaka", "Kishoreganj", "Austagram"),
  {
    area: "outside-dhaka",
    charge: 120,
  }
)

console.log("\n--- Incomplete / invalid location ---")
check("no division", area("", "", ""), { area: null, charge: null })
check("division only", area("Dhaka", "", ""), { area: null, charge: null })
check("division + district", area("Dhaka", "Dhaka", ""), {
  area: null,
  charge: null,
})
check("unknown district", area("Dhaka", "Atlantis", "Mirpur"), {
  area: null,
  charge: null,
})
check("district from another division", area("Dhaka", "Cox's Bazar", "Ramu"), {
  area: null,
  charge: null,
})
check("upazila from another district", area("Dhaka", "Dhaka", "Ramu"), {
  area: null,
  charge: null,
})

console.log(
  `\n${failures === 0 ? "All checks passed." : `${failures} check(s) failed.`}`
)
process.exitCode = failures === 0 ? 0 : 1
