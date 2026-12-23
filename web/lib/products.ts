export type Product = {
  id: string;
  name: string;
  category: "Sarees" | "Suits" | "Lehengas";
  /** Integer paise, the same as Zarivo. */
  price: number;
  description: string;
  colour: string;
};

// Sample data. Replace with your real products and prices.
export const products: Product[] = [
  { id: "banarasi-silk", name: "Banarasi Silk Saree", category: "Sarees", price: 449900, colour: "#8e1f3f", description: "Woven zari border with a rich pallu." },
  { id: "cotton-handloom", name: "Handloom Cotton Saree", category: "Sarees", price: 149900, colour: "#2f6b5e", description: "Light, breathable cotton for daily wear." },
  { id: "chanderi-suit", name: "Chanderi Suit Set", category: "Suits", price: 249900, colour: "#b5651d", description: "Kurta, bottom and dupatta. Unstitched." },
  { id: "anarkali", name: "Anarkali Suit", category: "Suits", price: 329900, colour: "#3b3f8f", description: "Flared silhouette with thread embroidery." },
  { id: "bridal-lehenga", name: "Bridal Lehenga", category: "Lehengas", price: 1899900, colour: "#a3132b", description: "Heavy embroidery with matching blouse and dupatta." },
  { id: "festive-lehenga", name: "Festive Lehenga", category: "Lehengas", price: 699900, colour: "#6d2a7c", description: "A lighter lehenga for functions and festivals." },
];

export const findProduct = (id: string) => products.find((p) => p.id === id);

export const rupees = (paise: number) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(paise / 100);
