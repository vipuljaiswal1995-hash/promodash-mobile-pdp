import type { PrintMethodId, ShippingSpeed } from "@/lib/pdp/types";

export const product = {
  sku: "SAMPLE-SKU",
  slug: "ridgeline-insulated-tumbler",
  name: "Ridgeline Insulated Tumbler",
  shortName: "Ridgeline Tumbler",
  brand: "Milton",
  rating: "4.8",
  ratingCount: "(2,431)",
  features: ["24h cold", "18/8 stainless", "BPA-free", "Leakproof"],
};

export const productColors = [
  { id: "navy", name: "Navy Blue", hex: "#15243c" },
  { id: "black", name: "Black", hex: "#141414" },
  { id: "white", name: "White", hex: "#ffffff" },
  { id: "sunset-orange", name: "Sunset Orange", hex: "#f0a43a" },
  { id: "mustard", name: "Mustard", hex: "#e5b72a" },
  { id: "indigo", name: "Indigo", hex: "#5d62d9" },
  { id: "green", name: "Green", hex: "#2a5f3a" },
  { id: "red", name: "Red", hex: "#e84855" },
];

export const productSizes = [
  { label: "12 oz", capacity: "355 mL", isInStock: true },
  { label: "16 oz", capacity: "473 mL", isInStock: true },
  { label: "20 oz", capacity: "590 mL", isInStock: true },
  { label: "24 oz", capacity: "710 mL", isInStock: true },
  { label: "32 oz", capacity: "946 mL", isInStock: true },
  { label: "40 oz", capacity: "1.18 L", isInStock: false },
];

export const bulkPriceTiers = [
  { label: "1–9", minimumQuantity: 1, price: 7.2 },
  { label: "10–49", minimumQuantity: 10, price: 5.6 },
  { label: "50–99", minimumQuantity: 50, price: 4.8 },
  { label: "100+", minimumQuantity: 100, price: 3.9 },
];

export const printMethods: Record<
  PrintMethodId,
  { name: string; description: string; price: number; minimumQuantity: number }
> = {
  "full-color": { name: "Full color", description: "Best for detailed logos & photos", price: 1.79, minimumQuantity: 1 },
  "one-color": { name: "One color", description: "Crisp for simple logos & text · any Pantone", price: 1.29, minimumQuantity: 1 },
  laser: { name: "Laser engraving", description: "Permanent, tone-on-tone, dishwasher-safe", price: 1.99, minimumQuantity: 24 },
  deboss: { name: "Deboss", description: "Pressed into the surface — no ink, subtle finish", price: 1.49, minimumQuantity: 1 },
};

export const shippingSpeeds: Record<ShippingSpeed, { name: string; arrivalDate: string; shortDate: string; price: number }> = {
  standard: { name: "Standard", arrivalDate: "Fri, Sep 25", shortDate: "Sep 25", price: 0 },
  priority: { name: "Priority rush", arrivalDate: "Fri, Sep 18", shortDate: "Sep 18", price: 3.99 },
};

export const printSafeColors = [
  "#15243c", "#ffffff", "#1e3a8a", "#0c6b63", "#f5a623", "#78350f",
  "#1e293b", "#d4145a", "#d9d400", "#ff9d57", "#5d62d9", "#6366f1",
];

export const reviews = [
  { name: "Priya R.", meta: "250 pcs · Sep 2", title: "Colors came out exactly like the proof", body: "We ordered 250 in navy with a full-color front for a sales kick-off. The proof flagged a thin line in our logo and they fixed it before printing. Every tumbler matched.", order: "Full color · 250 pcs" },
  { name: "Marcus T.", meta: "40 pcs · Aug 21", title: "Small batch, no fuss, no minimum", body: "Needed 40 for a new-hire kit. Ordered Tuesday, proof approved that afternoon, boxes arrived Monday. The laser engraving looks premium.", order: "Laser · 40 pcs" },
  { name: "Elena K.", meta: "1,200 pcs · Aug 9", title: "Held up through a three-day conference", body: "1,200 tumblers, two colors, one artwork. Bulk pricing kicked in automatically and the split-color toggle saved us a second order. Lids are genuinely leakproof.", order: "One color · 1,200 pcs" },
];

export const ratingBreakdown = [82, 12, 4, 1, 1];

export const specifications = [
  { label: "Material", text: "18/8 stainless steel, powder-coat finish" },
  { label: "Capacity", text: "12 · 16 · 20 · 24 · 32 oz" },
  { label: "Print area", text: "3.2 × 2.4 in front · full wrap available" },
  { label: "Lid", text: "Leakproof slide lid, straw-friendly" },
  { label: "Care", text: "Dishwasher-safe body · hand-wash lid" },
  { label: "Print methods", text: "Full color UV · one color · laser · deboss" },
];

export const crossSellProducts = [
  { name: "Heritage Canvas Tote", category: "TOTES · CANVAS", detail: "Screen print | 250 × 250 mm", price: "$6.80", bulkPrice: "$5.40 /ea at 100", rating: "4.7", ratingCount: "(212)", imagePath: "pdp/cross-sell-tote.webp" },
  { name: "Oversized Heavy Tee", category: "APPAREL · TEES", detail: "Screen print | 280 × 360 mm", price: "$9.20", bulkPrice: "$7.90 /ea at 100", rating: "4.8", ratingCount: "(534)", imagePath: "" },
  { name: "Hardcover Notebook A5", category: "STATIONERY", detail: "Deboss | 90 × 90 mm", price: "$7.40", bulkPrice: "$5.95 /ea at 100", rating: "4.6", ratingCount: "(98)", imagePath: "" },
];

export const frequentQuestions = [
  { question: "How do I know my logo will print sharply?", answer: "Upload any file and we run a print-readiness check on the spot. If it's low-res we'll offer a free vector clean-up, and you always approve a digital proof before anything prints." },
  { question: "Is there a minimum order?", answer: "" },
  { question: "Which print method should I choose?", answer: "" },
  { question: "When will my order actually arrive?", answer: "" },
  { question: "Can I order one sample before committing?", answer: "" },
  { question: "Will the print survive the dishwasher?", answer: "" },
];
