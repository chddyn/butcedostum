export interface Product {
  id: string;
  name: string;
  category: string;
  note: string;
}

export interface Store {
  id: string;
  name: string;
}

export interface PriceRecord {
  id: string;
  productId: string;
  storeId: string;
  brand: string;
  amount: string; // e.g. "1 Litre", "500g"
  price: number;  // TL Price
  date: string;   // YYYY-MM-DD
}

export interface ShoppingItem {
  productId: string;
  isChecked: boolean;
}

export interface TripPriceRecord {
  id: string;
  storeId: string; // referencing Store.id or storing store name directly
  brand: string;
  amount: string; // e.g. "1 Litre", "500g"
  price: number;  // TL price
}

export interface ShoppingTripItem {
  productId: string;
  isBought: boolean; // ticked off as purchased
  priceRecords: TripPriceRecord[]; // isolated price entries for this particular trip
}

export interface ShoppingTrip {
  id: string;
  title: string;
  period: "weekly" | "monthly" | "onetime"; // haftalık, aylık, tek seferlik
  createdAt: string;
  items: ShoppingTripItem[];
  isCompleted: boolean; // archived or completed trip
}

