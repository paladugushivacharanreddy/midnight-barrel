import { createContext, useContext, useEffect, useMemo, useState } from "react";

const CartContext = createContext(null);
const CART_KEY = "midnight_barrel_cart";

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(CART_KEY)) || [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(CART_KEY, JSON.stringify(items));
  }, [items]);

  function addItem(drink, quantity = 1) {
    setItems((current) => {
      const existing = current.find((item) => item.drink.id === drink.id);
      if (existing) {
        return current.map((item) =>
          item.drink.id === drink.id ? { ...item, quantity: item.quantity + quantity } : item,
        );
      }
      return [...current, { drink, quantity }];
    });
  }

  function updateQuantity(drinkId, quantity) {
    setItems((current) =>
      current
        .map((item) => (item.drink.id === drinkId ? { ...item, quantity: Math.max(1, quantity) } : item))
        .filter((item) => item.quantity > 0),
    );
  }

  function removeItem(drinkId) {
    setItems((current) => current.filter((item) => item.drink.id !== drinkId));
  }

  function clearCart() {
    setItems([]);
  }

  const subtotal = items.reduce((sum, item) => sum + Number(item.drink.price || 0) * item.quantity, 0);
  const tax = subtotal * 0.08;
  const serviceFee = subtotal * 0.05;
  const total = subtotal + tax + serviceFee;

  const value = useMemo(
    () => ({
      items,
      count: items.reduce((sum, item) => sum + item.quantity, 0),
      subtotal,
      tax,
      serviceFee,
      total,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
    }),
    [items, subtotal, tax, serviceFee, total],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const value = useContext(CartContext);
  if (!value) throw new Error("useCart must be used inside CartProvider");
  return value;
}

