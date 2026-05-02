import React, { useState, useEffect, useContext } from 'react';
import { Link, useParams, useSearchParams, useNavigate } from 'react-router-dom';
import {
    Package,
    ArrowLeft,
    CalendarDays,
    BadgeCheck,
    CreditCard,
    MapPin,
    Boxes,
    ReceiptText,
    Truck,
} from 'lucide-react';
import { AuthContext } from '../contexts/AuthContext';
import orderService from '../services/orderService';
import '../../sass/styles/pages/OrderHistory.scss';

const ORDERS_CACHE_KEY = 'fitgear_orders_cache';

const loadCachedOrders = () => {
    try {
        const cached = localStorage.getItem(ORDERS_CACHE_KEY);
        return cached ? JSON.parse(cached) : { pages: {}, details: {} };
    } catch (error) {
        return { pages: {}, details: {} };
    }
};

function OrderHistory() {
    const navigate = useNavigate();
    const { orderId } = useParams();
    const [searchParams] = useSearchParams();
    const { isLoggedIn } = useContext(AuthContext);
    const cachedOrders = loadCachedOrders();

    const [orders, setOrders] = useState(cachedOrders.pages?.[1]?.orders || []);
    const [currentOrder, setCurrentOrder] = useState(cachedOrders.details?.[orderId] || null);
    const [hasLoadedOrders, setHasLoadedOrders] = useState(false);
    const [hasLoadedOrder, setHasLoadedOrder] = useState(false);
    const [pagination, setPagination] = useState(cachedOrders.pages?.[1]?.pagination || {});
    const [currentPage, setCurrentPage] = useState(1);
    const [success, setSuccess] = useState(!!searchParams.get('success'));

    const getOrderStatusLabel = (status) => {
        if (status === 'completed') {
            return 'Completed';
        }

        if (status === 'processing') {
            return 'Processing';
        }

        return 'Pending - Awaiting Confirmation';
    };

    useEffect(() => {
        const nextCache = loadCachedOrders();
        const cachedPage = nextCache.pages?.[currentPage];
        setOrders(cachedPage?.orders || (currentPage === 1 ? orders : orders));
        setPagination(cachedPage?.pagination || (currentPage === 1 ? pagination : pagination));
        setHasLoadedOrders(!!cachedPage?.orders);
    }, [currentPage]);

    useEffect(() => {
        const nextCache = loadCachedOrders();
        setCurrentOrder(nextCache.details?.[orderId] || null);
        setHasLoadedOrder(!!nextCache.details?.[orderId]);
    }, [orderId]);

    useEffect(() => {
        const fetchOrders = async () => {
            try {
                const ordersData = await orderService.getOrders(currentPage, 10);
                setOrders(ordersData.data);
                setPagination({
                    current_page: ordersData.current_page,
                    last_page: ordersData.last_page,
                    total: ordersData.total,
                });

                try {
                    const existingCache = loadCachedOrders();
                    localStorage.setItem(
                        ORDERS_CACHE_KEY,
                        JSON.stringify({
                            ...existingCache,
                            pages: {
                                ...(existingCache.pages || {}),
                                [currentPage]: {
                                    orders: ordersData.data,
                                    pagination: {
                                        current_page: ordersData.current_page,
                                        last_page: ordersData.last_page,
                                        total: ordersData.total,
                                    },
                                },
                            },
                        })
                    );
                } catch (storageError) {
                    // Ignore storage write failures.
                }
            } catch (error) {
                console.error('Error fetching orders:', error);
            } finally {
                setHasLoadedOrders(true);
            }
        };

        if (isLoggedIn) {
            fetchOrders();
        }
    }, [isLoggedIn, currentPage]);

    useEffect(() => {
        if (orderId && isLoggedIn) {
            const fetchOrder = async () => {
                try {
                    const order = await orderService.getOrder(orderId);
                    setCurrentOrder(order);

                    try {
                        const existingCache = loadCachedOrders();
                        localStorage.setItem(
                            ORDERS_CACHE_KEY,
                            JSON.stringify({
                                ...existingCache,
                                details: {
                                    ...(existingCache.details || {}),
                                    [orderId]: order,
                                },
                            })
                        );
                    } catch (storageError) {
                        // Ignore storage write failures.
                    }
                } catch (error) {
                    console.error('Error fetching order:', error);
                } finally {
                    setHasLoadedOrder(true);
                }
            };
            fetchOrder();
        }
    }, [orderId, isLoggedIn]);

    // Show order detail if orderId is provided
    if (orderId) {
        if (!isLoggedIn) {
            return (
                <div className="order-history-page">
                    <div className="orders-empty orders-empty--auth">
                        <div className="orders-empty-icon">
                            <Package size={88} strokeWidth={1.8} aria-hidden="true" />
                        </div>
                        <h2>Sign in to view orders</h2>
                        <p>Log in to see your order history and tracking details.</p>
                        <Link to="/login" className="primary-btn">
                            Sign In
                        </Link>
                    </div>
                </div>
            );
        }

        if (!hasLoadedOrder && !currentOrder) {
            return (
                <div className="order-detail-page">
                    <Link to="/orders" className="back-link">
                        <ArrowLeft size={16} strokeWidth={2} aria-hidden="true" />
                        <span>Back to Orders</span>
                    </Link>

                    <div className="order-detail order-detail--placeholder" />
                </div>
            );
        }

        if (!currentOrder) {
            return <div className="error-message">Order not found</div>;
        }

        const detailStatusClass = currentOrder.status || 'pending';
        const shippingCost = Number(currentOrder.shipping_cost || 0);

        return (
            <div className="order-detail-page">
                <Link to="/orders" className="back-link">
                    <ArrowLeft size={16} strokeWidth={2} aria-hidden="true" />
                    <span>Back to Orders</span>
                </Link>

                {success && <div className="success-message">Order placed successfully!</div>}

                <div className="order-detail">
                    <div className="order-detail-header">
                        <div>
                            <h1>Order #{currentOrder.order_number}</h1>
                        </div>
                        <div className={`order-status-pill ${detailStatusClass}`}>
                            {getOrderStatusLabel(currentOrder.status)}
                        </div>
                    </div>

                    <div className="order-info">
                        <div className="info-section">
                            <h3>
                                <BadgeCheck size={16} strokeWidth={2} aria-hidden="true" />
                                <span>Order Status</span>
                            </h3>
                            <p className={`status ${currentOrder.status}`}>{getOrderStatusLabel(currentOrder.status).toUpperCase()}</p>
                        </div>

                        <div className="info-section">
                            <h3>
                                <ReceiptText size={16} strokeWidth={2} aria-hidden="true" />
                                <span>Order Details</span>
                            </h3>
                            <p>
                                <CalendarDays size={14} strokeWidth={2} className="inline-icon" aria-hidden="true" />
                                Order Date: {new Date(currentOrder.created_at).toLocaleDateString()}
                            </p>
                            <p>
                                <CreditCard size={14} strokeWidth={2} className="inline-icon" aria-hidden="true" />
                                Payment Method: {currentOrder.payment_method === 'cod' ? 'Cash on Delivery' : 'Card'}
                            </p>
                        </div>

                        <div className="info-section">
                            <h3>
                                <MapPin size={16} strokeWidth={2} aria-hidden="true" />
                                <span>Shipping Address</span>
                            </h3>
                            <p>{currentOrder.shipping_address}</p>
                        </div>
                    </div>

                    <div className="order-items">
                        <h3>
                            <Boxes size={16} strokeWidth={2} aria-hidden="true" />
                            <span>Items</span>
                        </h3>
                        <table>
                            <thead>
                                <tr>
                                    <th>Product</th>
                                    <th>Price</th>
                                    <th>Quantity</th>
                                    <th>Subtotal</th>
                                </tr>
                            </thead>
                            <tbody>
                                {currentOrder.items?.map((item) => (
                                    <tr key={item.id}>
                                        <td>{item.product?.name}</td>
                                        <td>₱{item.price}</td>
                                        <td>{item.quantity}</td>
                                        <td>₱{item.subtotal}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    <div className="order-totals">
                        <h3>
                            <Truck size={16} strokeWidth={2} aria-hidden="true" />
                            <span>Order Totals</span>
                        </h3>
                        <div className="totals-panel">
                            <div className="total-row">
                                <span>Subtotal</span>
                                <span>₱{currentOrder.subtotal}</span>
                            </div>
                            <div className="total-row">
                                <span>Tax</span>
                                <span>₱{currentOrder.tax}</span>
                            </div>
                            <div className="total-row">
                                <span>Shipping</span>
                                <span>{shippingCost > 0 ? `₱${shippingCost}` : 'FREE'}</span>
                            </div>
                            <div className="total-row grand-total">
                                <span>Total</span>
                                <span>₱{currentOrder.total_amount}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="order-history-page">
            <h1 className="order-history-title">Order History</h1>

            {!isLoggedIn ? (
                <div className="orders-empty orders-empty--auth">
                    <div className="orders-empty-icon">
                        <Package size={88} strokeWidth={1.8} aria-hidden="true" />
                    </div>
                    <h2>Sign in to view orders</h2>
                    <p>Log in to see your order history and tracking details.</p>
                    <Link to="/login" className="primary-btn">
                        Sign In
                    </Link>
                </div>
            ) : hasLoadedOrders && orders.length === 0 ? (
                <div className="orders-empty">
                    <div className="orders-empty-icon">
                        <Package size={88} strokeWidth={1.8} aria-hidden="true" />
                    </div>
                    <h2>No orders yet</h2>
                    <p>Start shopping to see your orders here!</p>
                    <button
                        type="button"
                        className="primary-btn"
                        onClick={() => navigate('/products')}
                    >
                        Start Shopping
                    </button>
                </div>
            ) : (
                <div className="orders-list-card">
                    {orders.map((order) => (
                        <div 
                            key={order.id} 
                            className="order-row"
                            onClick={() => navigate(`/orders/${order.id}`)}
                            style={{ cursor: 'pointer' }}
                        >
                            {(() => {
                                const statusClass = order.status === 'completed'
                                    ? 'completed'
                                    : order.status === 'processing'
                                    ? 'processing'
                                    : 'pending';
                                const orderItems = Array.isArray(order.items) ? order.items : [];
                                const fallbackImage = '/images/product-placeholder.svg';

                                return (
                                    <>
                            <div className="order-row-header">
                                <div className="order-main">
                                    <div className="order-number">
                                        Order #{order.order_number}
                                    </div>
                                    <div className="order-meta">
                                        <span className="meta-item">
                                            <CalendarDays size={14} strokeWidth={2} className="meta-icon" aria-hidden="true" />
                                            {new Date(order.created_at).toLocaleDateString()}
                                        </span>
                                    </div>
                                </div>
                                <div className={`order-status-pill ${statusClass}`}>
                                    {getOrderStatusLabel(order.status)}
                                </div>
                            </div>

                            {orderItems.length > 0 && (
                                <div className="order-row-body">
                                    {orderItems.map((item) => {
                                        const product = item.product || {};
                                        const itemImage = product.image_url || product.image || fallbackImage;
                                        const itemLineTotal = Number(
                                            item.subtotal || (Number(item.price || 0) * Number(item.quantity || 0))
                                        );

                                        return (
                                            <div key={item.id} className="order-item-row">
                                                <div className="order-item-image">
                                                    <img
                                                        src={itemImage}
                                                        alt={product.name || 'Product'}
                                                        onError={(e) => {
                                                            e.currentTarget.onerror = null;
                                                            e.currentTarget.src = fallbackImage;
                                                        }}
                                                    />
                                                </div>
                                                <div className="order-item-info">
                                                    <div className="order-item-name">
                                                        {product.name}
                                                    </div>
                                                    <div className="order-item-quantity">
                                                        Quantity: {item.quantity}
                                                    </div>
                                                </div>
                                                <div className="order-item-price-wrap">
                                                    <div className="order-item-price">₱{itemLineTotal.toFixed(2)}</div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}

                            <div className="order-row-footer">
                                <span>
                                    Payment Method: {order.payment_method === 'cod' ? 'Cash on Delivery' : 'Card'}
                                </span>
                                <div className="order-row-total">
                                    <div className="order-row-small">Tax: ₱{Number(order.tax || 0).toFixed(2)}</div>
                                    <div className="order-row-small">Shipping: {Number(order.shipping_cost || 0) > 0 ? `₱${Number(order.shipping_cost).toFixed(2)}` : 'FREE'}</div>
                                    <div className="order-row-grand">Total: ₱{Number(order.total_amount).toFixed(2)}</div>
                                </div>
                            </div>
                                    </>
                                );
                            })()}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

export default OrderHistory;

