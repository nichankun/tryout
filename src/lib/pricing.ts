export function getDiscountPercentage(price: number, originalPrice: number | null): number | null {
  if (originalPrice === null || originalPrice <= price || originalPrice <= 0) return null;

  return Math.round(((originalPrice - price) / originalPrice) * 100);
}
