import { createContext, useContext, useEffect, useState } from 'react';

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState(() => {
    try {
      const saved = localStorage.getItem('renteaseCart');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('renteaseCart', JSON.stringify(cartItems));
    } catch {
      // Ignore storage quota or private mode errors
    }
  }, [cartItems]);

  const addToCart = (product, selectedPlan) => {
    const availableStock = Number(product?.stock ?? 0);
    if (!product?._id || !selectedPlan || availableStock < 1) return false;

    let wasAdded = false;

    setCartItems((prev) => {
      const existingIndex = prev.findIndex(
        (item) =>
          item.productId === product._id &&
          item.tenureMonths === selectedPlan.tenureMonths
      );

      if (existingIndex > -1) {
        const currentItem = prev[existingIndex];
        const maxAllowed = Math.max(1, Number(currentItem.maxStock ?? availableStock));

        if (currentItem.quantity >= maxAllowed) {
          return prev;
        }

        wasAdded = true;
        return prev.map((item, idx) =>
          idx === existingIndex
            ? {
                ...item,
                quantity: item.quantity + 1,
                maxStock: availableStock,
              }
            : item
        );
      }

      wasAdded = true;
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
          maxStock: availableStock,
          quantity: 1,
        },
      ];
    });

    return wasAdded;
  };

  const updateQuantity = (productId, tenureMonths, newQty) => {
    setCartItems((prev) =>
      prev
        .map((item) => {
          if (
            item.productId === productId &&
            item.tenureMonths === tenureMonths
          ) {
            const maxAllowed = Math.max(1, Number(item.maxStock ?? 1));
            const clampedQty = Math.min(Number(newQty) || 0, maxAllowed);
            return clampedQty <= 0 ? null : { ...item, quantity: clampedQty };
          }
          return item;
        })
        .filter(Boolean)
    );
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
      value={{
        cartItems,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);