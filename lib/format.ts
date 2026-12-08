export function formatPrice(amount: number): string {
  return `BDT ${Math.round(amount).toLocaleString("en-US")}`
}
