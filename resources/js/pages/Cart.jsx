import React, { useContext, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, Trash2 } from 'lucide-react';
import { CartContext } from '../contexts/CartContext';
import { AuthContext } from '../contexts/AuthContext';
import '../../sass/styles/pages/Cart.scss';

function Cart() {
    const { isLoggedIn } = useContext(AuthContext);
    const { cart, fetchCart, updateCartItem, removeFromCart } = useContext(CartContext);

    useEffect(() => {
        if (isLoggedIn) {
            fetchCart();
        }
    }, [isLoggedIn, fetchCart]);



    // cart.total_amount comes from the API as a string (decimal),
    // so convert it to a number before doing math / toFixed.
    const currentCart = cart || { items: [], total_amount: 0 };
    const subtotal = Number(currentCart.total_amount || 0);
    const taxRate = 0.08;
    const tax = subtotal * taxRate;
    const totalQuantity = (currentCart.items || []).reduce((sum, item) => sum + (item.quantity || 0), 0);
    const shipping = totalQuantity >= 2 ? 0 : 50;
    const total = subtotal + tax + shipping;

    const handleQuantityChange = async (itemId, newQuantity) => {
        if (newQuantity < 1) return;
        try {
            await updateCartItem(itemId, newQuantity);
        } catch (error) {
            console.error('Error updating quantity:', error);
        }
    };

    const handleRemoveItem = async (itemId) => {
        try {
            await removeFromCart(itemId);
        } catch (error) {
            console.error('Error removing item:', error);
        }
    };

    const getItemImageUrl = (item) => {
        const product = item.product || {};
        const fallback = '/images/product-placeholder.svg';
        return product.image_url || product.image || fallback;
    };

    const getItemTotalPrice = (item) => {
        const explicitTotal = Number(item.total_price ?? item.subtotal);
        if (Number.isFinite(explicitTotal) && explicitTotal > 0) {
            return explicitTotal;
        }

        const unitPrice = Number(item.product?.price ?? 0);
        const quantity = Number(item.quantity ?? 0);
        return unitPrice * quantity;
    };

    return (
        <div className="cart-page">
            {!isLoggedIn ? (
                <div className="cart-empty cart-empty--auth">
                    <div className="cart-empty-icon">
                        <ShoppingBag size={88} strokeWidth={1.75} aria-hidden="true" />
                    </div>
                    <h1>Sign in to view your cart</h1>
                    <p>Log in to see saved items and continue shopping.</p>
                    <Link to="/login" className="primary-btn">
                        Sign In
                    </Link>
                </div>
            ) : currentCart.items && currentCart.items.length === 0 ? (
                <div className="cart-empty">
                    <div className="cart-empty-icon">
                        <ShoppingBag size={88} strokeWidth={1.75} aria-hidden="true" />
                    </div>
                    <h1>Your cart is empty</h1>
                    <p>Add some products to get started!</p>
                    <Link to="/products" className="text-link standalone">
                        Continue Shopping
                    </Link>
                </div>
            ) : (
                <>
                    <h1 className="cart-title">Shopping Cart</h1>
                    <div className="cart-layout">
                        <div className="cart-items">
                            {currentCart.items.map((item) => (
                                <div key={item.id} className="cart-item-card">
                                    <div className="item-image-wrap">
                                        <img
                                            src={getItemImageUrl(item)}
                                            alt={item.product?.name || 'Product image'}
                                            onError={(e) => {
                                                e.currentTarget.onerror = null;
                                                e.currentTarget.src = '/images/product-placeholder.svg';
                                            }}
                                        />
                                    </div>
                                    <div className="item-main">
                                        <h3 className="item-name">{item.product?.name}</h3>
                                        <p className="item-category">
                                            {item.product?.category?.name || 'Strength Equipment'}
                                        </p>
                                        <div className="item-quantity-row">
                                            <div className="quantity-box">
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        handleQuantityChange(
                                                            item.id,
                                                            Math.max(1, item.quantity - 1)
                                                        )
                                                    }
                                                    disabled={item.quantity <= 1}
                                                >
                                                    -
                                                </button>
                                                <span className="quantity-value">{item.quantity}</span>
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        handleQuantityChange(item.id, item.quantity + 1)
                                                    }
                                                >
                                                    +
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="item-side">
                                        <button
                                            type="button"
                                            className="remove-btn"
                                            onClick={() => handleRemoveItem(item.id)}
                                            aria-label="Remove item"
                                        >
                                            <Trash2 size={18} strokeWidth={2} aria-hidden="true" />
                                        </button>
                                        <p className="item-price">₱{getItemTotalPrice(item).toFixed(2)}</p>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="cart-summary">
                            <h2>Order Summary</h2>
                            <div className="summary-row">
                                <span>Subtotal</span>
                                <span>₱{subtotal.toFixed(2)}</span>
                            </div>
                            <div className="summary-row">
                                <span>Tax (8%)</span>
                                <span>₱{tax.toFixed(2)}</span>
                            </div>
                            <div className="summary-row">
                                <span>Shipping</span>
                                <span className="summary-free">{shipping === 0 ? 'FREE' : `₱${shipping.toFixed(2)}`}</span>
                            </div>
                            <div className="summary-total-row">
                                <span>Total</span>
                                <span>₱{total.toFixed(2)}</span>
                            </div>

                            <Link to="/checkout" className="primary-btn full-width">
                                Proceed to Checkout
                            </Link>
                            <Link to="/products" className="text-link">
                                Continue Shopping
                            </Link>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}

export default Cart;


