import { Product, Store, PriceRecord, ShoppingItem } from "./types";

export const INITIAL_PRODUCTS: Product[] = [
  { id: "p1", name: "Süt", category: "Süt & Kahvaltılık", note: "Tam yağlı veya yarım yağlı 1L kutu" },
  { id: "p2", name: "Ayçiçek Yağı", category: "Temel Gıda", note: "5 Litre Teneke" },
  { id: "p3", name: "Zeytin", category: "Süt & Kahvaltılık", note: "Siyah salamura zeytin" },
  { id: "p4", name: "Peynir", category: "Süt & Kahvaltılık", note: "Süzme peynir veya tam yağlı beyaz peynir" },
  { id: "p5", name: "Yumurta", category: "Süt & Kahvaltılık", note: "30'lu M Boy koli" },
];

export const INITIAL_STORES: Store[] = [
  { id: "s1", name: "Migros" },
  { id: "s2", name: "A101" },
  { id: "s3", name: "ŞOK" },
  { id: "s4", name: "CarrefourSA" },
  { id: "s5", name: "BİM" },
];

export const INITIAL_PRICE_RECORDS: PriceRecord[] = [
  // Süt Fiyatları
  { id: "pr1", productId: "p1", storeId: "s1", brand: "Sütaş", amount: "1 Litre", price: 52.90, date: "2026-06-03" },
  { id: "pr2", productId: "p1", storeId: "s2", brand: "Birşah", amount: "1 Litre", price: 45.90, date: "2026-06-01" },
  { id: "pr3", productId: "p1", storeId: "s3", brand: "Mis", amount: "1 Litre", price: 46.00, date: "2026-06-02" },
  { id: "pr4", productId: "p1", storeId: "s5", brand: "Dost", amount: "1 Litre", price: 44.50, date: "2026-06-03" },

  // Ayçiçek Yağı Fiyatları
  { id: "pr5", productId: "p2", storeId: "s1", brand: "Yudum", amount: "5 Litre", price: 249.90, date: "2026-06-02" },
  { id: "pr6", productId: "p2", storeId: "s3", brand: "Evin", amount: "5 Litre", price: 189.90, date: "2026-06-03" },
  { id: "pr7", productId: "p2", storeId: "s5", brand: "Sole", amount: "5 Litre", price: 192.50, date: "2026-06-02" },
  { id: "pr8", productId: "p2", storeId: "s4", brand: "Yudum", amount: "5 Litre", price: 239.90, date: "2026-06-01" },

  // Zeytin Fiyatları
  { id: "pr9", productId: "p3", storeId: "s1", brand: "Fora", amount: "1 kg", price: 149.90, date: "2026-06-01" },
  { id: "pr10", productId: "p3", storeId: "s2", brand: "Zeo", amount: "1 kg", price: 119.90, date: "2026-06-03" },
  { id: "pr11", productId: "p3", storeId: "s5", brand: "Kaanlar", amount: "1 kg", price: 129.50, date: "2026-06-02" },

  // Peynir Fiyatları
  { id: "pr12", productId: "p4", storeId: "s5", brand: "Aknaz", amount: "1 kg", price: 149.90, date: "2026-06-03" },
  { id: "pr13", productId: "p4", storeId: "s1", brand: "Sütaş Süzme", amount: "1 kg", price: 179.95, date: "2026-06-02" },
  { id: "pr14", productId: "p4", storeId: "s3", brand: "Mis Beyaz", amount: "1 kg", price: 154.90, date: "2026-06-03" },

  // Yumurta Fiyatları
  { id: "pr15", productId: "p5", storeId: "s3", brand: "Lio", amount: "30 Adet", price: 79.90, date: "2026-06-03" },
  { id: "pr16", productId: "p5", storeId: "s2", brand: "Tire", amount: "30 Adet", price: 84.90, date: "2026-06-02" },
  { id: "pr17", productId: "p5", storeId: "s5", brand: "Bili Bili", amount: "30 Adet", price: 77.50, date: "2026-06-03" },
];

export const INITIAL_SHOPPING_LIST: ShoppingItem[] = [
  { productId: "p1", isChecked: true },
  { productId: "p2", isChecked: true },
  { productId: "p3", isChecked: true },
  { productId: "p4", isChecked: true },
  { productId: "p5", isChecked: false },
];
