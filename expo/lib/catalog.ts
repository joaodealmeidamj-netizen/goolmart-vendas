export type CategoryId = "frescos" | "mercearia" | "talho" | "padaria" | "bebidas" | "eletronicos" | "moda" | "casa" | "beleza" | "brinquedos";

export type Product = {
  id: string;
  name: string;
  /** How it is sold: "1 kg", "12 unidades". */
  unit: string;
  price: number;
  /** The price before this week's offer. */
  was?: number;
  category: CategoryId;
  /** A bundled picture, as `require` returns it. */
  image: number;
  about: string;
};

export const categories: { id: CategoryId; name: string }[] = [
  { id: "frescos", name: "Frutas e legumes" },
  { id: "mercearia", name: "Mercearia" },
  { id: "talho", name: "Talho e lacticínios" },
  { id: "padaria", name: "Padaria" },
  { id: "bebidas", name: "Bebidas" },
  { id: "eletronicos", name: "Eletrónicos" },
  { id: "moda", name: "Moda" },
  { id: "casa", name: "Casa" },
  { id: "beleza", name: "Beleza" },
  { id: "brinquedos", name: "Brinquedos" },
];

export type DepartmentId = "supermercado" | "eletronicos" | "moda" | "casa" | "beleza" | "brinquedos";

/** The shop's main sections, as shown on the home screen. */
export const departments: { id: DepartmentId; name: string; image: number; categories: CategoryId[] }[] = [
  { id: "supermercado", name: "Supermercado", image: require("../assets/home/cat-supermercado.jpg"), categories: ["frescos", "mercearia", "talho", "padaria", "bebidas"] },
  { id: "eletronicos", name: "Eletrónicos", image: require("../assets/home/cat-eletronicos.jpg"), categories: ["eletronicos"] },
  { id: "moda", name: "Moda", image: require("../assets/home/cat-moda.jpg"), categories: ["moda"] },
  { id: "casa", name: "Casa", image: require("../assets/home/cat-casa.jpg"), categories: ["casa"] },
  { id: "beleza", name: "Beleza", image: require("../assets/home/cat-beleza.jpg"), categories: ["beleza"] },
  { id: "brinquedos", name: "Brinquedos", image: require("../assets/home/cat-brinquedos.jpg"), categories: ["brinquedos"] },
];

/** Vazio até entrarem os produtos reais da loja. */
export const products: Product[] = [];

/** The products shown under "Produtos em Destaque". */
export const featuredIds: string[] = [];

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
