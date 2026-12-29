export type Product = {
  id: string;
  name: string;
  /** How it is sold: "1 kg", "12 unidades". */
  unit: string;
  price: number;
  /** The price before this week's offer. */
  was?: number;
  /** A bundled picture, as `require` returns it. */
  image: number;
  about: string;
};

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

/** Products whose name matches what was typed, accents and case ignored. */
export function findProducts(query: string): Product[] {
  const q = plain(query);
  return products.filter((p) => q === "" || plain(p.name).includes(q));
}
