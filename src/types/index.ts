export interface MenuItem {
  id: number;
  name: string;
  description: string;
  price: number;
  imageurl: string;
  category: string;
  available: boolean;
}

export interface CartItem {
  menuItem: MenuItem;
  notes: string;
  firstname: string;
  quantity: number;
}

export interface Order {
  id: number;
  userid: number;
  ordertime: string;
  pickuptime: string;
  status: string;
  tax: number;
  tip: number;
  area: string;
  location: string;
  pan: string;
  expiry_month: number;
  expiry_year: number;
  items: CartItem[];
}
