import React, { useState, useContext, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { CartContext } from '../contexts/CartContext';
import { AuthContext } from '../contexts/AuthContext';
import orderService from '../services/orderService';
import addressService from '../services/addressService';
import { Box, Truck, CreditCard } from 'lucide-react';
import '../../sass/styles/pages/Checkout.scss';

function Checkout() {
    const navigate = useNavigate();
    const { isLoggedIn, user } = useContext(AuthContext);
    const { cart, fetchCart } = useContext(CartContext);

    // Shipping form fields
    const [fullName, setFullName] = useState('');
    const [phoneNumber, setPhoneNumber] = useState('');
    const [region, setRegion] = useState('');
    const [province, setProvince] = useState('');
    const [city, setCity] = useState('');
    const [barangay, setBarangay] = useState('');
    const [addressDetails, setAddressDetails] = useState('');

    const [paymentMethod, setPaymentMethod] = useState('cod');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const applyShippingAddress = (address) => {
        setFullName(address.full_name || '');
        setPhoneNumber(address.phone || '');
        setRegion(address.region || '');
        setProvince(address.province || '');
        setCity(address.city || '');
        setBarangay(address.barangay || '');
        setAddressDetails(address.details || '');
    };

    const loadDefaultAddress = async () => {
        try {
            const addresses = await addressService.getAddresses();
            const defaultAddress = addresses.find((address) => Boolean(address.is_default));

            if (defaultAddress) {
                applyShippingAddress(defaultAddress);
                return;
            }

            // Fallback to first saved address if no default is set.
            if (addresses.length > 0) {
                applyShippingAddress(addresses[0]);
                return;
            }

            // Fallback to account profile info when no saved addresses exist.
            setFullName(user?.name || '');
            setPhoneNumber(user?.phone || '');
        } catch (err) {
            // Keep checkout usable even when address fetch fails.
            setFullName(user?.name || '');
            setPhoneNumber(user?.phone || '');
        }
    };

    useEffect(() => {
        if (!isLoggedIn) {
            navigate('/login');
        } else {
            fetchCart();
            loadDefaultAddress();
        }
    }, [isLoggedIn, user?.id]);

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!fullName.trim() || !phoneNumber.trim() || !region.trim() || !province.trim() || !city.trim() || !barangay.trim()) {
            setError('Please complete all required shipping fields');
            return;
        }

        const shippingAddress = [
            `Name: ${fullName}`,
            `Phone: ${phoneNumber}`,
            `Region: ${region}`,
            `Province: ${province}`,
            `City: ${city}`,
            `Barangay: ${barangay}`,
            addressDetails ? `Address Details: ${addressDetails}` : null,
        ]
            .filter(Boolean)
            .join('\n');

        try {
            setLoading(true);
            setError(null);

            const order = await orderService.checkout(paymentMethod, shippingAddress, null);

            // Clear cart and redirect
            await fetchCart();
            navigate(`/orders/${order.id}?success=true`);
        } catch (err) {
            setError(err.response?.data?.message || 'Error processing order');
        } finally {
            setLoading(false);
        }
    };

    if (!isLoggedIn) return null;
    if (!cart) return <div>Loading...</div>;

    const toNumber = (value) => {
        const parsed = Number(value);
        return Number.isFinite(parsed) ? parsed : 0;
    };

    const subtotal = toNumber(cart.total_amount);
    const taxRate = 0.08;
    const tax = subtotal * taxRate;
    const totalQuantity = (cart.items || []).reduce((sum, item) => sum + (item.quantity || 0), 0);
    const shipping = totalQuantity >= 2 ? 0 : 50;
    const total = subtotal + tax + shipping;

    const getItemImageUrl = (item) => {
        const product = item.product || {};
        const fallback = '/images/product-placeholder.svg';
        let url = product.image_url || product.image;
        if (!url) return fallback;
        if (!url.startsWith('http') && !url.startsWith('/')) {
            return `/storage/${url}`;
        }
        return url;
    };

    return (
        <div className="checkout-page">
            <h1 className="checkout-title">Checkout</h1>

            {error && <div className="checkout-error">{error}</div>}

            <form onSubmit={handleSubmit}>
                <div className="checkout-layout">
                    <div className="checkout-main">
                        {/* Order Items */}
                        <div className="section-card order-items-card">
                            <div className="section-header">
                                <span className="section-icon"><Box size={18} strokeWidth={1.8} aria-hidden="true" /></span>
                                <h2>Order Items</h2>
                            </div>
                            {cart.items?.map((item) => (
                                <div key={item.id} className="order-item-row">
                                    <div className="order-item-image">
                                        <img
                                            src={getItemImageUrl(item)}
                                            alt={item.product?.name || 'Product image'}
                                        />
                                    </div>
                                    <div className="order-item-info">
                                        <h3>{item.product?.name}</h3>
                                        <p className="order-item-category">
                                            {item.product?.category?.name || 'Strength Equipment'}
                                        </p>
                                        <p className="order-item-quantity">Quantity: {item.quantity}</p>
                                    </div>
                                    <div className="order-item-price">
                                        ${ (toNumber(item.price) * toNumber(item.quantity)).toFixed(2) }
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Shipping Information */}
                        <div className="section-card shipping-card">
                            <div className="section-header">
                                <span className="section-icon"><Truck size={18} strokeWidth={1.8} aria-hidden="true" /></span>
                                <h2>Shipping Information</h2>
                            </div>
                            <div className="shipping-grid">
                                <div className="field">
                                    <label>
                                        Full Name *
                                        <input
                                            type="text"
                                            value={fullName}
                                            onChange={(e) => setFullName(e.target.value)}
                                            placeholder="e.g., Juan Dela Cruz"
                                            required
                                        />
                                    </label>
                                </div>
                                <div className="field">
                                    <label>
                                        Phone Number *
                                        <input
                                            type="tel"
                                            value={phoneNumber}
                                            onChange={(e) => setPhoneNumber(e.target.value)}
                                            placeholder="+63 XXX XXX XXXX"
                                            required
                                        />
                                    </label>
                                </div>
                                <div className="field">
                                    <label>
                                        Region *
                                        <input
                                            type="text"
                                            value={region}
                                            onChange={(e) => setRegion(e.target.value)}
                                            placeholder="e.g., NCR, Region III"
                                            required
                                        />
                                    </label>
                                </div>
                                <div className="field">
                                    <label>
                                        Province *
                                        <input
                                            type="text"
                                            value={province}
                                            onChange={(e) => setProvince(e.target.value)}
                                            placeholder="e.g., Metro Manila, Bulacan"
                                            required
                                        />
                                    </label>
                                </div>
                                <div className="field">
                                    <label>
                                        City *
                                        <input
                                            type="text"
                                            value={city}
                                            onChange={(e) => setCity(e.target.value)}
                                            placeholder="e.g., Quezon City, Makati"
                                            required
                                        />
                                    </label>
                                </div>
                                <div className="field">
                                    <label>
                                        Barangay *
                                        <input
                                            type="text"
                                            value={barangay}
                                            onChange={(e) => setBarangay(e.target.value)}
                                            placeholder="e.g., Brgy. San Antonio"
                                            required
                                        />
                                    </label>
                                </div>
                                <div className="field full-width">
                                    <label>
                                        Address Details (Optional)
                                        <textarea
                                            value={addressDetails}
                                            onChange={(e) => setAddressDetails(e.target.value)}
                                            placeholder="House/Unit number, Street name, Building name, Landmarks"
                                            rows="3"
                                        />
                                    </label>
                                </div>
                            </div>
                        </div>

                        {/* Payment Method */}
                        <div className="section-card payment-card">
                            <div className="section-header">
                                <span className="section-icon"><CreditCard size={18} strokeWidth={1.8} aria-hidden="true" /></span>
                                <h2>Payment Method</h2>
                            </div>
                            <div className="payment-options">
                                <label className={`payment-option ${paymentMethod === 'cod' ? 'selected' : ''}`}>
                                    <div className="option-main">
                                        <input
                                            type="radio"
                                            value="cod"
                                            checked={paymentMethod === 'cod'}
                                            onChange={(e) => setPaymentMethod(e.target.value)}
                                        />
                                        <div className="option-text">
                                            <div className="option-title">Cash on Delivery</div>
                                            <div className="option-subtitle">Pay when you receive your order</div>
                                        </div>
                                    </div>
                                    <div className="option-check">✓</div>
                                </label>

                                <label className={`payment-option ${paymentMethod === 'card' ? 'selected' : ''}`}>
                                    <div className="option-main">
                                        <input
                                            type="radio"
                                            value="card"
                                            checked={paymentMethod === 'card'}
                                            onChange={(e) => setPaymentMethod(e.target.value)}
                                        />
                                        <div className="option-text">
                                            <div className="option-title">Credit/Debit Card</div>
                                            <div className="option-subtitle">Simulated payment (no actual processing)</div>
                                        </div>
                                    </div>
                                    <div className="option-check" />
                                </label>
                            </div>
                        </div>
                    </div>

                    {/* Order Summary */}
                    <div className="checkout-summary">
                        <div className="summary-card">
                            <h2>Order Summary</h2>
                            <div className="summary-divider" aria-hidden="true" />
                            <div className="summary-row">
                                <span>Subtotal</span>
                                <span>${subtotal.toFixed(2)}</span>
                            </div>
                            <div className="summary-row">
                                <span>Tax (8%)</span>
                                <span>${tax.toFixed(2)}</span>
                            </div>
                            <div className="summary-row">
                                <span>Shipping</span>
                                <span className="summary-free">{shipping === 0 ? 'FREE' : `₱${shipping.toFixed(2)}`}</span>
                            </div>
                            <div className="summary-row summary-total">
                                <span>Total</span>
                                <span className="summary-total-amount">${total.toFixed(2)}</span>
                            </div>
                            <button
                                className="place-order-btn"
                                type="submit"
                                disabled={loading}
                            >
                                {!loading && <Box className="btn-icon" size={18} strokeWidth={1.8} aria-hidden="true" />}
                                {loading ? 'Processing...' : 'Place Order'}
                            </button>
                        </div>
                    </div>
                </div>
            </form>
        </div>
    );
}

export default Checkout;

