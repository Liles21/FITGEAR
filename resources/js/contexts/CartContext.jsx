import React, { createContext, useState, useEffect, useCallback } from 'react';
import cartService from '../services/cartService';

export const CartContext = createContext();

const CART_CACHE_KEY = 'fitgear_cart_cache';

const loadCachedCart = () => {
    try {
        const cached = localStorage.getItem(CART_CACHE_KEY);
        return cached ? JSON.parse(cached) : null;
    } catch (error) {
        return null;
    }
};

export function CartProvider({ children }) {
    const [cart, setCart] = useState(() => loadCachedCart());
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        try {
            if (cart) {
                localStorage.setItem(CART_CACHE_KEY, JSON.stringify(cart));
            } else {
                localStorage.removeItem(CART_CACHE_KEY);
            }
        } catch (error) {
            // Ignore storage write failures.
        }
    }, [cart]);

    const fetchCart = useCallback(async () => {
        try {
            const cartData = await cartService.getCart();
            setCart(cartData);
        } catch (error) {
            console.error('Error fetching cart:', error);
            // If not logged in or request fails, keep existing cart state
        }
    }, []);

    // Fetch cart on mount if token exists
    useEffect(() => {
        const token = localStorage.getItem('auth_token');
        if (token) {
            fetchCart();
        } else {
            setCart(null);
        }
    }, [fetchCart]);

    const addToCart = async (productId, quantity) => {
        try {
            setLoading(true);
            const updatedCart = await cartService.addItem(productId, quantity);
            setCart(updatedCart);
            return updatedCart;
        } catch (error) {
            console.error('Cart add item error:', error);
            throw error; // Re-throw so caller can handle
        } finally {
            setLoading(false);
        }
    };

    const updateCartItem = async (itemId, quantity) => {
        try {
            const updatedCart = await cartService.updateItem(itemId, quantity);
            setCart(updatedCart);
            return updatedCart;
        } catch (error) {
            throw error;
        }
    };

    const removeFromCart = async (itemId) => {
        const previousCart = cart;

        if (previousCart && previousCart.items) {
            setCart({
                ...previousCart,
                items: previousCart.items.filter((item) => item.id !== itemId),
            });
        }

        try {
            const updatedCart = await cartService.removeItem(itemId);
            setCart(updatedCart);
            return updatedCart;
        } catch (error) {
            setCart(previousCart);
            throw error;
        }
    };

    const clearCart = async () => {
        try {
            const updatedCart = await cartService.clearCart();
            setCart(updatedCart);
            return updatedCart;
        } catch (error) {
            throw error;
        }
    };

    const getCartItemCount = () => {
        if (!cart || !cart.items) return 0;
        return cart.items.reduce((count, item) => count + item.quantity, 0);
    };

    return (
        <CartContext.Provider value={{
            cart,
            loading,
            fetchCart,
            addToCart,
            updateCartItem,
            removeFromCart,
            clearCart,
            getCartItemCount,
        }}>
            {children}
        </CartContext.Provider>
    );
}
