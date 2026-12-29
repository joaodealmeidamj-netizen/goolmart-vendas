// Basket rules. Pure: no React Native imports, so `bun test` can run it.

/** Product id → quantity. */
export type Lines = Record<string, number>;

export const DELIVERY_FEE = 1000;
/** Baskets from this subtotal up are delivered free. */
export const FREE_DELIVERY_FROM = 15000;
export const MAX_QUANTITY = 99;

/** A new basket with `id` at `quantity`; zero or less removes the line. */
export function setQuantity(lines: Lines, id: string, quantity: number): Lines {
  const next = { ...lines };
  const q = Math.min(MAX_QUANTITY, Math.floor(quantity));
  if (q <= 0) delete next[id];
  else next[id] = q;
  return next;
}

/** A new basket with every line of `extra` added on top of `lines`. */
export function addLines(lines: Lines, extra: Lines): Lines {
  let next = lines;
  for (const [id, quantity] of Object.entries(extra)) next = setQuantity(next, id, (next[id] ?? 0) + quantity);
  return next;
}

export function countItems(lines: Lines): number {
  return Object.values(lines).reduce((sum, quantity) => sum + quantity, 0);
}

export function subtotal(lines: Lines, priceOf: (id: string) => number): number {
  return Object.entries(lines).reduce((sum, [id, quantity]) => sum + priceOf(id) * quantity, 0);
}

export function deliveryFee(sub: number): number {
  return sub <= 0 || sub >= FREE_DELIVERY_FROM ? 0 : DELIVERY_FEE;
}

export type Totals = { subtotal: number; delivery: number; total: number; missingForFreeDelivery: number };

export function totals(lines: Lines, priceOf: (id: string) => number): Totals {
  const sub = subtotal(lines, priceOf);
  const delivery = deliveryFee(sub);
  return {
    subtotal: sub,
    delivery,
    total: sub + delivery,
    missingForFreeDelivery: sub > 0 ? Math.max(0, FREE_DELIVERY_FROM - sub) : 0,
  };
}
