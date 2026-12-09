import { createContext, useContext, useEffect, useState } from 'react';

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState(() => {
    const saved = localStorage.getItem('renteaseCart');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('renteaseCart', JSON.stringify(cartItems));
  }, [cartItems]);

  const addToCart = (product, selectedPlan) => {
    setCartItems((prev) => {
      const existingIndex = prev.findIndex(
        (item) =>
          item.productId === product._id &&
          item.tenureMonths === selectedPlan.tenureMonths
      );

      if (existingIndex > -1) {
        const updated = [...prev];
        updated[existingIndex].quantity += 1;
        return updated;
      }

      return [
        ...prev,
        {
          productId: product._id,
          name: product.name,
          image: product.images?.[0] || '',
          category: product.category,
          tenureMonths: selectedPlan.tenureMonths,
          monthlyRent: selectedPlan.monthlyRent,
          securityDeposit: product.securityDeposit,
          quantity: 1,
        },
      ];
    });
  };

  const removeFromCart = (productId, tenureMonths) => {
    setCartItems((prev) =>
      prev.filter(
        (item) =>
          !(item.productId === productId && item.tenureMonths === tenureMonths)
      )
    );
  };

  const clearCart = () => setCartItems([]);

  return (
    <CartContext.Provider
      value={{ cartItems, addToCart, removeFromCart, clearCart }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);