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
  { id: "telefone", name: "Smartphone", unit: "1 unidade", price: 99900, was: 124900, category: "eletronicos", image: require("../assets/products/telefone.jpg"), about: "Telemóvel com ecrã grande." },
  { id: "sapatilhas", name: "Sapatilhas", unit: "1 par", price: 45900, was: 65900, category: "moda", image: require("../assets/products/sapatilhas.jpg"), about: "Sapatilhas brancas e pretas para o dia a dia." },
  { id: "fritadeira", name: "Fritadeira sem óleo", unit: "1 unidade", price: 74900, was: 99900, category: "casa", image: require("../assets/products/fritadeira.jpg"), about: "Fritadeira de ar quente para cozinhar com pouco óleo." },
  { id: "detergente", name: "Detergente OMO", unit: "1 saco", price: 6900, was: 11500, category: "mercearia", image: require("../assets/products/detergente.jpg"), about: "Detergente em pó para a roupa." },
];

/** The products shown under "Produtos em Destaque". */
export const featuredIds = ["telefone", "sapatilhas", "fritadeira", "detergente"];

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
