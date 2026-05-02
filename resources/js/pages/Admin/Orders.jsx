import React, { useState, useEffect, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../../contexts/AuthContext';
import { LayoutGrid, Package, ShoppingCart, Users as UsersIcon } from 'lucide-react';
import adminService from '../../services/adminService';
import '../../../sass/styles/pages/Admin/Dashboard.scss';
import '../../../sass/styles/pages/Admin/AdminOrders.scss';

const ADMIN_ORDERS_CACHE_KEY = 'fitgear_admin_orders_cache';

const loadCachedOrders = () => {
    try {
        const cached = localStorage.getItem(ADMIN_ORDERS_CACHE_KEY);
        return cached ? JSON.parse(cached) : null;
    } catch (error) {
        return null;
    }
};

function AdminOrders() {
    const navigate = useNavigate();
    const { isLoggedIn, user } = useContext(AuthContext);
    const cachedData = loadCachedOrders();
    const [orders, setOrders] = useState(cachedData?.orders || []);
    const [pagination, setPagination] = useState(cachedData?.pagination || { current_page: 1, last_page: 1 });
    const [currentPage, setCurrentPage] = useState(1);

    useEffect(() => {
        if (!isLoggedIn || user?.role !== 'admin') {
            navigate('/');
            return;
        }

        const fetchOrders = async () => {
            try {
                const data = await adminService.getAdminOrders(currentPage, 10, {});
                const ordersData = data.data || [];
                const paginationData = {
                    current_page: data.current_page ?? currentPage,
                    last_page: data.last_page ?? currentPage,
                };
                setOrders(ordersData);
                setPagination(paginationData);

                try {
                    localStorage.setItem(
                        ADMIN_ORDERS_CACHE_KEY,
                        JSON.stringify({
                            orders: ordersData,
                            pagination: paginationData,
                        })
                    );
                } catch (storageError) {
                    // Ignore storage write failures.
                }
            } catch (error) {
                console.error('Error fetching orders:', error);
            }
        };

        fetchOrders();
    }, [isLoggedIn, user, navigate, currentPage]);

    const handleStatusChange = async (orderId, newStatus) => {
        try {
            await adminService.updateOrderStatus(orderId, newStatus);
            const data = await adminService.getAdminOrders(currentPage, 10, {});
            setOrders(data.data || []);
        } catch (error) {
            alert('Error updating order status');
        }
    };

    const formatPaymentMethod = (paymentMethod) => {
        if (!paymentMethod) return 'N/A';
        if (paymentMethod === 'cod') return 'Cash on Delivery';
        if (paymentMethod === 'card') return 'Card Payment';
        return paymentMethod;
    };

    if (!isLoggedIn || user?.role !== 'admin') return null;

    return (
        <div className="admin-dashboard-page admin-orders-page">
            <aside className="admin-sidebar">
                <nav className="sidebar-nav">
                    <Link to="/admin" className="sidebar-link">
                        <span className="sidebar-icon"><LayoutGrid size={20} strokeWidth={1.9} /></span>
                        <span>Dashboard</span>
                    </Link>
                    <Link to="/admin/products" className="sidebar-link">
                        <span className="sidebar-icon"><Package size={20} strokeWidth={1.9} /></span>
                        <span>Products</span>
                    </Link>
                    <Link to="/admin/orders" className="sidebar-link active">
                        <span className="sidebar-icon"><ShoppingCart size={20} strokeWidth={1.9} /></span>
                        <span>Orders</span>
                    </Link>
                    <Link to="/admin/users" className="sidebar-link">
                        <span className="sidebar-icon"><UsersIcon size={20} strokeWidth={1.9} /></span>
                        <span>Users</span>
                    </Link>
                </nav>
            </aside>

            <main className="admin-main admin-orders-main">
                <h1 className="admin-page-title">Manage Orders</h1>

                {orders.length === 0 ? (
                    <div className="no-orders-card">
                        <p>No orders found.</p>
                    </div>
                ) : (
                    <div className="orders-card-list">
                        {orders.map((order) => {
                            const totalAmount = Number(order.total_amount ?? 0).toFixed(2);
                            const createdAt = order.created_at
                                ? new Date(order.created_at).toLocaleDateString()
                                : '';
                            const itemsCount = order.items_count ?? order.items?.length ?? 0;

                            return (
                                <section key={order.id} className="order-card">
                                    <div className="order-card-header">
                                        <div>
                                            <h2 className="order-title">
                                                Order #{order.order_number || order.id}
                                            </h2>
                                            <p className="order-subtitle">
                                                {createdAt}
                                            </p>
                                        </div>
                                        <select
                                            className="status-select"
                                            value={order.status}
                                            onChange={(e) => handleStatusChange(order.id, e.target.value)}
                                        >
                                            <option value="pending">Pending</option>
                                            <option value="processing">Processing</option>
                                            <option value="completed">Completed</option>
                                            <option value="cancelled">Cancelled</option>
                                        </select>
                                    </div>

                                    <div className="order-meta">
                                        <p className="meta-line">Customer: {order.user?.name} {order.user?.email && `(${order.user.email})`}</p>
                                        <p className="meta-line">Payment Method: {formatPaymentMethod(order.payment_method)}</p>
                                        <p className="meta-line">Items: {itemsCount}</p>
                                        <p className="meta-line">Total: ₱{totalAmount}</p>
                                    </div>

                                    <hr className="order-divider" />

                                    <div className="order-items-title">Order Items:</div>
                                    <div className="order-items-list">
                                        {order.items && order.items.length > 0 ? (
                                            order.items.map((item) => (
                                                <div key={item.id} className="order-item-row">
                                                    <div className="item-thumb">
                                                        {item.product?.image_url && (
                                                            <img
                                                                src={item.product.image_url}
                                                                alt={item.product.name}
                                                            />
                                                        )}
                                                    </div>
                                                    <div className="item-main">
                                                        <p className="item-name">
                                                            {item.product?.name || 'Product'}
                                                        </p>
                                                    </div>
                                                    <div className="item-side">
                                                        <span className="item-qty">Qty: {item.quantity}</span>
                                                        <span className="item-price">
                                                            ₱{Number(item.subtotal ?? item.total_price ?? 0).toFixed(2)}
                                                        </span>
                                                    </div>
                                                </div>
                                            ))
                                        ) : (
                                            <p className="no-items-text">No items for this order.</p>
                                        )}
                                    </div>
                                </section>
                            );
                        })}
                    </div>
                )}

                {pagination.last_page > 1 && (
                    <div className="pagination">
                        <button
                            disabled={currentPage === 1}
                            onClick={() => setCurrentPage((p) => p - 1)}
                        >
                            Previous
                        </button>
                        <span>
                            Page {pagination.current_page} of {pagination.last_page}
                        </span>
                        <button
                            disabled={currentPage === pagination.last_page}
                            onClick={() => setCurrentPage((p) => p + 1)}
                        >
                            Next
                        </button>
                    </div>
                )}
            </main>
        </div>
    );
}

export default AdminOrders;

