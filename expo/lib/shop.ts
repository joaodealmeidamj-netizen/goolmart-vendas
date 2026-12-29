import AsyncStorage from "@react-native-async-storage/async-storage";
import { useSyncExternalStore } from "react";

import type { Place } from "./account";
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
  /** The delivery point from the phone's GPS, when allowed. */
  location?: Place;
};

type Shop = { cart: Lines; orders: Order[]; address: string; favorites: string[] };

const KEY = "goolmart:shop:v1";

let shop: Shop = { cart: {}, orders: [], address: "", favorites: [] };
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
    // Drops the example orders and the products that earlier versions saved on the phone.
    const cart = Object.fromEntries(Object.entries(parsed.cart ?? {}).filter(([id]) => productById(id)));
    const orders = (parsed.orders ?? []).filter((o) => !o.id.startsWith("exemplo-"));
    shop = { cart, orders, address: parsed.address ?? "", favorites: parsed.favorites ?? [] };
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

export function toggleFavorite(id: string) {
  const favorites = shop.favorites.includes(id) ? shop.favorites.filter((f) => f !== id) : [id, ...shop.favorites];
  commit({ ...shop, favorites });
}

export function setAddress(address: string) {
  commit({ ...shop, address });
}

export function placeOrder(choice: { deliverAt: number; hours: string; payment: string; location?: Place }): Order {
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
