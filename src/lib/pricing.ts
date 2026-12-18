const idrFormatter = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

/** Format an IDR amount without decimal places. */
export function formatIdr(amount: number): string {
  return idrFormatter.format(amount);
}

/** Calculate whole-percentage discount when originalPrice exceeds price. */
export function getDiscountPercentage(price: number, originalPrice: number | null): number | null {
  if (originalPrice === null || originalPrice <= price || originalPrice <= 0) return null;

  return Math.round(((originalPrice - price) / originalPrice) * 100);
}
