import AsyncStorage from "@react-native-async-storage/async-storage";
import { useSyncExternalStore } from "react";

import { addLines, type Lines, setQuantity as withQuantity, totals } from "./cart";
import { priceOf, productById } from "./catalog";

export type OrderLine = { id: string; quantity: number; price: number };

export type Order = {
  id: string;
  number: number;
  createdAt: number;
  lines: OrderLine[];
  subtotal: number;
  delivery: number;
  total: number;
  /** Start of the delivery window, and its hours as chosen ("16h–18h"). */
  deliverAt: number;
  hours: string;
  payment: string;
  address: string;
  /** An example order the app starts with, until the person clears them. */
  sample?: boolean;
};

type Shop = { cart: Lines; orders: Order[]; address: string };

const KEY = "goolmart:shop:v1";
const DAY = 86400000;

function sampleOrder(number: number, daysAgo: number, cart: Lines, now: number): Order {
  const t = totals(cart, priceOf);
  const createdAt = now - daysAgo * DAY;
  return {
    id: `exemplo-${number}`,
    number,
    createdAt,
    lines: Object.entries(cart).map(([id, quantity]) => ({ id, quantity, price: priceOf(id) })),
    subtotal: t.subtotal,
    delivery: t.delivery,
    total: t.total,
    deliverAt: createdAt,
    hours: "16h–18h",
    payment: "Dinheiro na entrega",
    address: "",
    sample: true,
  };
}

function initial(): Shop {
  const now = Date.now();
  return {
    cart: {},
    address: "",
    orders: [
      sampleOrder(1042, 3, { arroz: 1, ovos: 1, leite: 4, pao: 2, banana: 2, agua: 2 }, now),
      sampleOrder(1041, 12, { frango: 1, tomate: 2, cebola: 1, oleo: 1, feijao: 2, sumo: 2 }, now),
    ],
  };
}

let shop: Shop = initial();
const listeners = new Set<() => void>();

function commit(next: Shop) {
  shop = next;
  for (const notify of listeners) notify();
  AsyncStorage.setItem(KEY, JSON.stringify(shop)).catch(() => {});
}

AsyncStorage.getItem(KEY)
  .then((saved) => {
    if (!saved) return;
    const parsed = JSON.parse(saved) as Partial<Shop>;
    shop = { cart: parsed.cart ?? {}, orders: parsed.orders ?? [], address: parsed.address ?? "" };
    for (const notify of listeners) notify();
  })
  .catch(() => {});

function subscribe(notify: () => void) {
  listeners.add(notify);
  return () => {
    listeners.delete(notify);
  };
}

/** The basket, the orders and the delivery address, kept on this phone. */
export function useShop(): Shop {
  return useSyncExternalStore(subscribe, () => shop, () => shop);
}

export function setQuantity(id: string, quantity: number) {
  commit({ ...shop, cart: withQuantity(shop.cart, id, quantity) });
}

/** Puts a past order's products back in the basket; returns the basket as it was, for Undo. */
export function repeatOrder(order: Order): Lines {
  const before = shop.cart;
  const extra: Lines = {};
  for (const line of order.lines) if (productById(line.id)) extra[line.id] = line.quantity;
  commit({ ...shop, cart: addLines(shop.cart, extra) });
  return before;
}

export function restoreCart(cart: Lines) {
  commit({ ...shop, cart });
}

export function setAddress(address: string) {
  commit({ ...shop, address });
}

export function placeOrder(choice: { deliverAt: number; hours: string; payment: string }): Order {
  const t = totals(shop.cart, priceOf);
  const order: Order = {
    id: Date.now().toString(36),
    number: shop.orders.reduce((max, o) => Math.max(max, o.number), 1000) + 1,
    createdAt: Date.now(),
    lines: Object.entries(shop.cart).map(([id, quantity]) => ({ id, quantity, price: priceOf(id) })),
    subtotal: t.subtotal,
    delivery: t.delivery,
    total: t.total,
    ...choice,
    address: shop.address.trim(),
  };
  commit({ ...shop, cart: {}, orders: [order, ...shop.orders] });
  return order;
}

export function clearSampleOrders() {
  commit({ ...shop, orders: shop.orders.filter((o) => !o.sample) });
}
