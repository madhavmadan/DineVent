import { createContext, useContext, useState } from 'react';
import type { ReactNode } from 'react';
import type { CartItem } from '../types';
import type { MenuItem } from '../types';

interface CartContextType {
  cart: CartItem[];
  addToCart: (item: MenuItem) => void;
  removeFromCart: (index: number) => void;
  updateQuantity: (index: number, quantity: number) => void;
  updateNotes: (index: number, notes: string) => void;
  updateFirstname: (index: number, firstname: string) => void;
  clearCart: () => void;
  total: number;
  totalItems: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);

  const addToCart = (menuItem: MenuItem) => {
    setCart(prev => {
      const existing = prev.findIndex(item => item.menuItem.id === menuItem.id);
      if (existing !== -1) {
        // Item already in cart — increment quantity
        return prev.map((item, i) =>
          i === existing ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      // New item
      return [...prev, { menuItem, notes: '', firstname: '', quantity: 1 }];
    });
  };

  const removeFromCart = (index: number) => {
    setCart(prev => prev.filter((_, i) => i !== index));
  };

  const updateQuantity = (index: number, quantity: number) => {
    if (quantity < 1) {
      // Remove the item if quantity drops below 1
      setCart(prev => prev.filter((_, i) => i !== index));
    } else {
      setCart(prev =>
        prev.map((item, i) => i === index ? { ...item, quantity } : item)
      );
    }
  };

  const updateNotes = (index: number, notes: string) => {
    setCart(prev => prev.map((item, i) => i === index ? { ...item, notes } : item));
  };

  const updateFirstname = (index: number, firstname: string) => {
    setCart(prev => prev.map((item, i) => i === index ? { ...item, firstname } : item));
  };

  const clearCart = () => setCart([]);

  const total = cart.reduce((sum, item) => sum + item.menuItem.price * item.quantity, 0);
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <CartContext.Provider value={{
      cart, addToCart, removeFromCart, updateQuantity,
      updateNotes, updateFirstname, clearCart, total, totalItems,
    }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used within CartProvider');
  return context;
}
