import { expect, test } from "bun:test";

import { addLines, countItems, deliveryFee, setQuantity, totals } from "./cart";
import { formatMoney } from "./money";

const prices: Record<string, number> = { arroz: 6500, pao: 600 };
const priceOf = (id: string) => prices[id] ?? 0;

test("the total is the sum of the lines plus delivery", () => {
  expect(totals({ arroz: 1, pao: 2 }, priceOf)).toEqual({
    subtotal: 7700,
    delivery: 1000,
    total: 8700,
    missingForFreeDelivery: 7300,
  });
});

test("delivery is free from 15.000 Kz and for an empty basket", () => {
  expect(deliveryFee(14999)).toBe(1000);
  expect(deliveryFee(15000)).toBe(0);
  expect(deliveryFee(0)).toBe(0);
  expect(totals({ arroz: 3 }, priceOf).total).toBe(19500);
});

test("a quantity of zero removes the line", () => {
  expect(setQuantity({ arroz: 1, pao: 2 }, "pao", 0)).toEqual({ arroz: 1 });
  expect(countItems(setQuantity({ arroz: 1 }, "pao", 3))).toBe(4);
});

test("repeating an order adds to what is already in the basket", () => {
  expect(addLines({ pao: 1 }, { pao: 2, arroz: 1 })).toEqual({ pao: 3, arroz: 1 });
});

test("money is written with grouped thousands", () => {
  expect(formatMoney(14300)).toBe("14.300 Kz");
  expect(formatMoney(600)).toBe("600 Kz");
});
