import type { ImageSourcePropType } from "react-native";

export type CategoryId = "frescos" | "mercearia" | "talho" | "padaria" | "bebidas";

export type Product = {
  id: string;
  name: string;
  /** How it is sold: "1 kg", "12 unidades". */
  unit: string;
  price: number;
  /** The price before this week's offer. */
  was?: number;
  category: CategoryId;
  image: ImageSourcePropType;
  about: string;
};

export const categories: { id: CategoryId; name: string }[] = [
  { id: "frescos", name: "Frutas e legumes" },
  { id: "mercearia", name: "Mercearia" },
  { id: "talho", name: "Talho e lacticínios" },
  { id: "padaria", name: "Padaria" },
  { id: "bebidas", name: "Bebidas" },
];

export const products: Product[] = [
  { id: "banana", name: "Banana", unit: "1 kg", price: 1200, category: "frescos", image: require("../assets/products/banana.jpg"), about: "Bananas maduras, doces e prontas a comer." },
  { id: "tomate", name: "Tomate", unit: "1 kg", price: 1800, was: 2200, category: "frescos", image: require("../assets/products/tomate.jpg"), about: "Tomate em rama, firme e sumarento, bom para salada e para o refogado." },
  { id: "arroz", name: "Arroz agulha", unit: "5 kg", price: 6500, was: 7200, category: "mercearia", image: require("../assets/products/arroz.jpg"), about: "Arroz de grão longo que fica solto. Saco de 5 kg para o mês." },
  { id: "ovos", name: "Ovos", unit: "12 unidades", price: 2600, category: "talho", image: require("../assets/products/ovos.jpg"), about: "Uma dúzia de ovos castanhos, classe M." },
  { id: "pao", name: "Pão carcaça", unit: "6 unidades", price: 600, category: "padaria", image: require("../assets/products/pao.jpg"), about: "Carcaças estaladiças, cozidas no próprio dia." },
  { id: "frango", name: "Frango inteiro", unit: "cerca de 1,3 kg", price: 4800, was: 5400, category: "talho", image: require("../assets/products/frango.jpg"), about: "Frango fresco inteiro, limpo e pronto a temperar." },
  { id: "leite", name: "Leite meio-gordo", unit: "1 L", price: 1300, category: "talho", image: require("../assets/products/leite.jpg"), about: "Leite UHT meio-gordo. Guarda-se fora do frio até abrir." },
  { id: "cebola", name: "Cebola", unit: "1 kg", price: 1500, category: "frescos", image: require("../assets/products/cebola.jpg"), about: "Cebola amarela, a base de qualquer refogado." },
  { id: "oleo", name: "Óleo de girassol", unit: "1 L", price: 2900, category: "mercearia", image: require("../assets/products/oleo.jpg"), about: "Óleo de girassol para fritar e cozinhar." },
  { id: "agua", name: "Água sem gás", unit: "5 L", price: 900, category: "bebidas", image: require("../assets/products/agua.jpg"), about: "Garrafão de água mineral natural." },
  { id: "feijao", name: "Feijão manteiga", unit: "1 kg", price: 2400, category: "mercearia", image: require("../assets/products/feijao.jpg"), about: "Feijão manteiga seco, cremoso depois de cozido." },
  { id: "sumo", name: "Sumo de laranja", unit: "1 L", price: 2200, category: "bebidas", image: require("../assets/products/sumo.jpg"), about: "Sumo de laranja espremido, sem açúcar adicionado." },
];

const byId = new Map(products.map((p) => [p.id, p]));

export function productById(id: string): Product | undefined {
  return byId.get(id);
}

export function priceOf(id: string): number {
  return byId.get(id)?.price ?? 0;
}

const plain = (text: string) => text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();

/** Products of a category (or all) whose name matches what was typed, accents and case ignored. */
export function findProducts(query: string, category: CategoryId | "tudo"): Product[] {
  const q = plain(query);
  return products.filter((p) => (category === "tudo" || p.category === category) && (q === "" || plain(p.name).includes(q)));
}
