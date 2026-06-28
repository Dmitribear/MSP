import type { PriceChange } from "../types/domain";

export function changeAmount(change: PriceChange): number | null {
  if (change.oldPrice == null || change.newPrice == null) return null;
  return change.newPrice - change.oldPrice;
}

export function changePercent(change: PriceChange): number | null {
  if (change.oldPrice == null || change.newPrice == null || change.oldPrice === 0) {
    return null;
  }
  return ((change.newPrice - change.oldPrice) / change.oldPrice) * 100;
}
