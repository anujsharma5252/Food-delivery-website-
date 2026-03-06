import { createContext, useState, useEffect } from 'react';

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState([]);
  const [restaurantInfo, setRestaurantInfo] = useState(null);

  // Load cart from localStorage on component mount
  useEffect(() => {
    const savedCart = localStorage.getItem('cart');
    const savedRestaurant = localStorage.getItem('restaurant');

    if (savedCart) {
      setCartItems(JSON.parse(savedCart));
    }

    if (savedRestaurant) {
      setRestaurantInfo(JSON.parse(savedRestaurant));
    }
  }, []);

  // Save cart to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(cartItems));

    if (restaurantInfo) {
      localStorage.setItem('restaurant', JSON.stringify(restaurantInfo));
    }
  }, [cartItems, restaurantInfo]);

  // Add item to cart
  const addToCart = (item, restaurant) => {
    // Check if trying to add from different restaurant
    if (restaurantInfo && restaurant._id !== restaurantInfo._id) {
      if (!window.confirm('Adding items from a different restaurant will clear your current cart. Continue?')) {
        return;
      }
      // Clear cart if confirmed
      setCartItems([]);
      setRestaurantInfo(restaurant);
    }

    // Set restaurant if cart is empty
    if (!restaurantInfo) {
      setRestaurantInfo(restaurant);
    }

    // Check if item already in cart
    const existingItem = cartItems.find(cartItem => cartItem._id === item._id);

    if (existingItem) {
      // Increment quantity if item exists
      setCartItems(cartItems.map(cartItem =>
        cartItem._id === item._id
          ? { ...cartItem, quantity: cartItem.quantity + 1 }
          : cartItem
      ));
    } else {
      // Add new item with quantity 1
      setCartItems([...cartItems, { ...item, quantity: 1 }]);
    }
  };

  // Remove item from cart
  const removeFromCart = (itemId) => {
    const existingItem = cartItems.find(item => item._id === itemId);

    if (existingItem.quantity === 1) {
      // Remove item if quantity is 1
      setCartItems(cartItems.filter(item => item._id !== itemId));
    } else {
      // Decrease quantity
      setCartItems(cartItems.map(item =>
        item._id === itemId
          ? { ...item, quantity: item.quantity - 1 }
          : item
      ));
    }

    // Clear restaurant info if cart becomes empty
    if (cartItems.length === 1 && cartItems[0].quantity === 1) {
      setRestaurantInfo(null);
    }
  };

  // Clear cart completely
  const clearCart = () => {
    setCartItems([]);
    setRestaurantInfo(null);
    localStorage.removeItem('cart');
    localStorage.removeItem('restaurant');
  };

  // Get cart total
  const getCartTotal = () => {
    return cartItems.reduce((total, item) => total + (item.price * item.quantity), 0);
  };

  // Get cart item count
  const getCartCount = () => {
    return cartItems.reduce((count, item) => count + item.quantity, 0);
  };

  return (
    <CartContext.Provider
      value={{
        cartItems,
        restaurantInfo,
        addToCart,
        removeFromCart,
        clearCart,
        getCartTotal,
        getCartCount
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export default CartContext;