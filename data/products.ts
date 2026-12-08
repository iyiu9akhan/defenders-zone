import type { Product } from "@/types"

export const products: Product[] = [
  {
    id: "dz-ankle-01",
    slug: "apex-ankle-pro",
    name: "Apex Ankle Pro",
    category: "ankle",
    price: 290,
    shortDescription: "Breathable low-cut ankle sock with heel tab protection.",
    description:
      "Designed for daily sneaker wear, the Apex Ankle Pro pairs a soft combed-cotton footbed with a blister-guard heel tab that stays put from morning commute to evening walk.",
    features: [
      "Blister-guard heel tab keeps socks from slipping",
      "Breathable mesh ventilation zones on top of foot",
      "Reinforced heel and toe for everyday durability",
    ],
    fabric: "80% Combed Cotton, 17% Polyamide, 3% Elastane",
    care: "Machine wash cold with similar colors. Tumble dry low.",
    colors: [
      {
        name: "Crimson Red",
        hex: "#C8102E",
        inStock: true,
        images: [
          "/demo/apex-ankle-pro-crimson-1.svg",
          "/demo/apex-ankle-pro-crimson-2.svg",
        ],
      },
      {
        name: "Jet Black",
        hex: "#17171A",
        inStock: true,
        images: [
          "/demo/apex-ankle-pro-black-1.svg",
          "/demo/apex-ankle-pro-black-2.svg",
        ],
      },
      {
        name: "Cloud Grey",
        hex: "#A1A1AA",
        inStock: false,
        images: [
          "/demo/apex-ankle-pro-grey-1.svg",
          "/demo/apex-ankle-pro-grey-2.svg",
        ],
      },
    ],
    sizes: [
      { label: "M (39–42)", inStock: true },
      { label: "L (43–45)", inStock: true },
      { label: "Free size", inStock: false },
    ],
  },
  {
    id: "dz-ankle-02",
    slug: "stealth-low-ankle",
    name: "Stealth Low Ankle",
    category: "ankle",
    price: 260,
    shortDescription: "Featherweight no-show fit with silicone heel grip.",
    description:
      "Clean, invisible profile under low-top sneakers and loafers. Features an internal silicone heel strip to prevent slipping and breathable mesh panels across the top of the foot.",
    features: [
      "Internal silicone heel grip prevents bunching",
      "Invisible no-show cut for sneakers and loafers",
      "Lightweight combed cotton for warm weather",
    ],
    fabric: "78% Combed Cotton, 19% Nylon, 3% Spandex",
    care: "Machine wash cold. Line dry for best elasticity.",
    colors: [
      {
        name: "Charcoal",
        hex: "#27272A",
        inStock: true,
        images: [
          "/demo/stealth-low-ankle-charcoal-1.svg",
          "/demo/stealth-low-ankle-charcoal-2.svg",
        ],
      },
      {
        name: "Bone White",
        hex: "#E4E4E7",
        inStock: true,
        images: [
          "/demo/stealth-low-ankle-white-1.svg",
          "/demo/stealth-low-ankle-white-2.svg",
        ],
      },
    ],
    sizes: [
      { label: "M (39–42)", inStock: true },
      { label: "L (43–45)", inStock: false },
      { label: "Free size", inStock: true },
    ],
  },
  {
    id: "dz-crew-01",
    slug: "classic-ribbed-crew",
    name: "Classic Ribbed Crew",
    category: "crew",
    price: 350,
    shortDescription: "Mid-calf ribbed knit with reinforced heel and toe.",
    description:
      "Our signature everyday crew sock. Built with a snug ribbed cuff that never sags, seamless toe closure, and plush underfoot cushioning for long days on your feet.",
    features: [
      "Stay-up ribbed cuff holds shape all day",
      "Smooth seamless toe closure prevents rubbing",
      "Cushioned footbed for all-day standing and walking",
    ],
    fabric: "82% Combed Cotton, 15% Polyamide, 3% Elastane",
    care: "Machine wash warm, gentle cycle. Do not bleach.",
    colors: [
      {
        name: "Obsidian",
        hex: "#17171A",
        inStock: true,
        images: [
          "/demo/classic-ribbed-crew-obsidian-1.svg",
          "/demo/classic-ribbed-crew-obsidian-2.svg",
        ],
      },
      {
        name: "Crimson",
        hex: "#C8102E",
        inStock: true,
        images: [
          "/demo/classic-ribbed-crew-crimson-1.svg",
          "/demo/classic-ribbed-crew-crimson-2.svg",
        ],
      },
      {
        name: "Warm Sand",
        hex: "#C2B59B",
        inStock: false,
        images: [
          "/demo/classic-ribbed-crew-sand-1.svg",
          "/demo/classic-ribbed-crew-sand-2.svg",
        ],
      },
    ],
    sizes: [
      { label: "M (39–42)", inStock: true },
      { label: "L (43–45)", inStock: true },
    ],
  },
  {
    id: "dz-crew-02",
    slug: "heritage-stripe-crew",
    name: "Heritage Stripe Crew",
    category: "crew",
    price: 380,
    shortDescription: "Retro twin-stripe cuff with soft terry footbed.",
    description:
      "A nod to classic athletic heritage with twin contrast stripes at the cuff and a cushioned terry sole that pairs effortlessly with shorts, chinos, or joggers.",
    features: [
      "Twin-stripe retro cuff detail",
      "Soft terry-loop sole for extra comfort",
      "Breathable organic cotton blend",
    ],
    fabric: "80% Organic Cotton, 18% Polyester, 2% Elastane",
    care: "Machine wash cold. Tumble dry low.",
    colors: [
      {
        name: "Navy Slate",
        hex: "#1E293B",
        inStock: true,
        images: [
          "/demo/heritage-stripe-crew-navy-1.svg",
          "/demo/heritage-stripe-crew-navy-2.svg",
        ],
      },
      {
        name: "Heather Grey",
        hex: "#9CA3AF",
        inStock: true,
        images: [
          "/demo/heritage-stripe-crew-grey-1.svg",
          "/demo/heritage-stripe-crew-grey-2.svg",
        ],
      },
      {
        name: "Deep Maroon",
        hex: "#881337",
        inStock: true,
        images: [
          "/demo/heritage-stripe-crew-maroon-1.svg",
          "/demo/heritage-stripe-crew-maroon-2.svg",
        ],
      },
    ],
    sizes: [
      { label: "Free size", inStock: true },
      { label: "L (43–45)", inStock: true },
    ],
  },
  {
    id: "dz-sports-01",
    slug: "velocity-run-cushion",
    name: "Velocity Run Cushion",
    category: "sports",
    price: 420,
    shortDescription: "Moisture-wicking runner sock with compression arch band.",
    description:
      "Engineered for road runs and gym sessions. Targeted cushioning absorbs impact at the heel and ball of the foot while ventilated mesh zones keep heat and sweat in check.",
    features: [
      "Targeted heel and forefoot impact cushioning",
      "Snug arch compression band reduces foot fatigue",
      "Quick-dry moisture-wicking yarn",
    ],
    fabric: "65% Performance Poly, 30% Nylon, 5% Lycra",
    care: "Machine wash cold. Air dry.",
    colors: [
      {
        name: "Signal Red",
        hex: "#C8102E",
        inStock: true,
        images: [
          "/demo/velocity-run-cushion-red-1.svg",
          "/demo/velocity-run-cushion-red-2.svg",
        ],
      },
      {
        name: "Carbon Black",
        hex: "#18181B",
        inStock: true,
        images: [
          "/demo/velocity-run-cushion-carbon-1.svg",
          "/demo/velocity-run-cushion-carbon-2.svg",
        ],
      },
      {
        name: "Cobalt Blue",
        hex: "#1D4ED8",
        inStock: true,
        images: [
          "/demo/velocity-run-cushion-blue-1.svg",
          "/demo/velocity-run-cushion-blue-2.svg",
        ],
      },
    ],
    sizes: [
      { label: "M (39–42)", inStock: true },
      { label: "L (43–45)", inStock: true },
    ],
  },
  {
    id: "dz-sports-02",
    slug: "court-grip-athletic",
    name: "Court Grip Athletic",
    category: "sports",
    price: 450,
    shortDescription: "High-density sole cushion with locked-in ankle support.",
    description:
      "Built for quick lateral cuts on the court or turf. Thick terry underfoot padding reduces friction inside training shoes while the ribbed ankle collar locks your heel in place.",
    features: [
      "High-density terry sole absorbs court impact",
      "Ribbed ankle collar for lateral stability",
      "Reinforced toe box resists wear during quick stops",
    ],
    fabric: "72% Combed Cotton, 24% Polyamide, 4% Elastane",
    care: "Machine wash cold inside out. Tumble dry low.",
    colors: [
      {
        name: "Jet Black",
        hex: "#17171A",
        inStock: true,
        images: [
          "/demo/court-grip-athletic-black-1.svg",
          "/demo/court-grip-athletic-black-2.svg",
        ],
      },
      {
        name: "Stark White",
        hex: "#E4E4E7",
        inStock: true,
        images: [
          "/demo/court-grip-athletic-white-1.svg",
          "/demo/court-grip-athletic-white-2.svg",
        ],
      },
      {
        name: "Crimson",
        hex: "#C8102E",
        inStock: false,
        images: [
          "/demo/court-grip-athletic-crimson-1.svg",
          "/demo/court-grip-athletic-crimson-2.svg",
        ],
      },
    ],
    sizes: [
      { label: "M (39–42)", inStock: true },
      { label: "L (43–45)", inStock: false },
    ],
  },
  {
    id: "dz-formal-01",
    slug: "mercer-dress-formal",
    name: "Mercer Dress Formal",
    category: "formal",
    price: 390,
    shortDescription: "Smooth 200-needle combed cotton for tailored dress shoes.",
    description:
      "Ultra-smooth fine-gauge knit that slides cleanly into leather oxfords and derbies without bulk. Breathable all day in office settings with a stay-up comfort band.",
    features: [
      "200-needle fine-gauge mercerized cotton",
      "Zero-bulk profile tailored for dress shoes",
      "Comfort-stretch cuff stays up without pinching",
    ],
    fabric: "85% Mercerized Cotton, 13% Polyamide, 2% Elastane",
    care: "Machine wash cold gentle. Lay flat or line dry.",
    colors: [
      {
        name: "Midnight Black",
        hex: "#17171A",
        inStock: true,
        images: [
          "/demo/mercer-dress-formal-black-1.svg",
          "/demo/mercer-dress-formal-black-2.svg",
        ],
      },
      {
        name: "Espresso",
        hex: "#451A03",
        inStock: true,
        images: [
          "/demo/mercer-dress-formal-espresso-1.svg",
          "/demo/mercer-dress-formal-espresso-2.svg",
        ],
      },
      {
        name: "Charcoal",
        hex: "#3F3F46",
        inStock: true,
        images: [
          "/demo/mercer-dress-formal-charcoal-1.svg",
          "/demo/mercer-dress-formal-charcoal-2.svg",
        ],
      },
    ],
    sizes: [
      { label: "M (39–42)", inStock: true },
      { label: "L (43–45)", inStock: true },
    ],
  },
  {
    id: "dz-formal-02",
    slug: "boardroom-fine-knit",
    name: "Boardroom Fine Knit",
    category: "formal",
    price: 410,
    shortDescription: "Subtle micro-ribbed dress sock with hand-linked toe.",
    description:
      "Refined micro-ribbed texture with zero toe-seam ridge. Keeps feet cool and comfortable from morning meetings through evening dinners.",
    features: [
      "Hand-linked flat toe seam for zero irritation",
      "Subtle micro-rib texture for formal tailoring",
      "Lightweight breathable knit for all-season wear",
    ],
    fabric: "84% Combed Cotton, 14% Nylon, 2% Elastane",
    care: "Machine wash cold. Do not iron.",
    colors: [
      {
        name: "Deep Navy",
        hex: "#172554",
        inStock: false,
        images: [
          "/demo/boardroom-fine-knit-navy-1.svg",
          "/demo/boardroom-fine-knit-navy-2.svg",
        ],
      },
      {
        name: "Graphite",
        hex: "#374151",
        inStock: false,
        images: [
          "/demo/boardroom-fine-knit-graphite-1.svg",
          "/demo/boardroom-fine-knit-graphite-2.svg",
        ],
      },
    ],
    sizes: [
      { label: "Free size", inStock: false },
      { label: "M (39–42)", inStock: false },
    ],
  },
]

export function getProductBySlug(slug: string): Product | undefined {
  return products.find((p) => p.slug === slug)
}

export function getRelatedProducts(product: Product, limit = 4): Product[] {
  const sameCategory = products.filter(
    (p) => p.id !== product.id && p.category === product.category
  )
  const others = products.filter(
    (p) => p.id !== product.id && p.category !== product.category
  )
  return [...sameCategory, ...others].slice(0, limit)
}
