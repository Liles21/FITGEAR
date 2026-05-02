import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../../contexts/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowUpRight, DollarSign, LayoutGrid, Package, ShoppingCart, ShoppingBag, Users as UsersIcon } from 'lucide-react';
import adminService from '../../services/adminService';
import '../../../sass/styles/pages/Admin/Dashboard.scss';

const ADMIN_DASHBOARD_CACHE_KEY = 'fitgear_admin_dashboard_cache';

const loadCachedDashboard = () => {
    try {
        const cached = localStorage.getItem(ADMIN_DASHBOARD_CACHE_KEY);
        return cached ? JSON.parse(cached) : null;
    } catch (error) {
        return null;
    }
};

function AdminDashboard() {
    const navigate = useNavigate();
    const { isLoggedIn, user } = useContext(AuthContext);
    const cachedData = loadCachedDashboard();
    const [stats, setStats] = useState(cachedData?.stats || null);
    const [productSummary, setProductSummary] = useState(
        cachedData?.productSummary || {
            total: 0,
            lowStockCount: 0,
            lowStockProducts: [],
        }
    );
    const [recentOrders, setRecentOrders] = useState(cachedData?.recentOrders || []);

    useEffect(() => {
        if (!isLoggedIn || user?.role !== 'admin') {
            navigate('/');
            return;
        }

        const fetchData = async () => {
            try {
                const [dashboardStats, productsPage, ordersPage] = await Promise.all([
                    adminService.getDashboardStats(),
                    adminService.getAdminProducts(1, 50),
                    adminService.getAdminOrders(1, 5),
                ]);

                setStats(dashboardStats);

                const products = productsPage?.data || [];
                const totalProducts = productsPage?.meta?.total || products.length;
                const lowStock = products.filter((p) => typeof p.stock === 'number' && p.stock < 10);
                const newSummary = {
                    total: totalProducts,
                    lowStockCount: lowStock.length,
                    lowStockProducts: lowStock.slice(0, 4),
                };
                setProductSummary(newSummary);
                setRecentOrders(ordersPage?.data || []);

                try {
                    localStorage.setItem(
                        ADMIN_DASHBOARD_CACHE_KEY,
                        JSON.stringify({
                            stats: dashboardStats,
                            productSummary: newSummary,
                            recentOrders: ordersPage?.data || [],
                        })
                    );
                } catch (storageError) {
                    // Ignore storage write failures.
                }
            } catch (error) {
                console.error('Error loading admin dashboard data:', error);
            }
        };

        fetchData();
    }, [isLoggedIn, user, navigate]);

    if (!isLoggedIn || user?.role !== 'admin') return null;

    const totalRevenue = Number(stats?.totalRevenue ?? 0) || 0;
    const totalOrders = Number(stats?.totalOrders ?? 0) || 0;
    const pendingOrders = Number(stats?.pendingOrders ?? 0) || 0;
    const totalProducts = productSummary.total;
    const lowStockCount = productSummary.lowStockCount;
    const registeredUsers = stats?.totalUsers ?? 0;

    return (
        <div className="admin-dashboard-page">
            <aside className="admin-sidebar">
                <nav className="sidebar-nav">
                    <Link to="/admin" className="sidebar-link active">
                        <span className="sidebar-icon"><LayoutGrid size={20} strokeWidth={1.9} /></span>
                        <span>Dashboard</span>
                    </Link>
                    <Link to="/admin/products" className="sidebar-link">
                        <span className="sidebar-icon"><Package size={20} strokeWidth={1.9} /></span>
                        <span>Products</span>
                    </Link>
                    <Link to="/admin/orders" className="sidebar-link">
                        <span className="sidebar-icon"><ShoppingCart size={20} strokeWidth={1.9} /></span>
                        <span>Orders</span>
                    </Link>
                    <Link to="/admin/users" className="sidebar-link">
                        <span className="sidebar-icon"><UsersIcon size={20} strokeWidth={1.9} /></span>
                        <span>Users</span>
                    </Link>
                </nav>
            </aside>

            <main className="admin-main">
                <div className="summary-grid">
                    <div className="summary-card">
                        <div className="summary-top">
                            <div className="summary-icon revenue">
                                <DollarSign size={24} strokeWidth={1.9} />
                            </div>
                            <span className="summary-boost"><ArrowUpRight size={20} strokeWidth={2} /></span>
                        </div>
                        <div className="summary-content">
                            <p className="summary-value">₱{totalRevenue.toFixed(2)}</p>
                            <p className="summary-label">Total Revenue</p>
                        </div>
                    </div>
                    <div className="summary-card">
                        <div className="summary-top">
                            <div className="summary-icon orders">
                                <ShoppingCart size={24} strokeWidth={1.9} />
                            </div>
                        </div>
                        <div className="summary-content">
                            <p className="summary-value">{totalOrders}</p>
                            <p className="summary-label">Total Orders</p>
                            <p className="summary-sub">{pendingOrders} pending</p>
                        </div>
                    </div>
                    <div className="summary-card">
                        <div className="summary-top">
                            <div className="summary-icon products">
                                <ShoppingBag size={24} strokeWidth={1.9} />
                            </div>
                        </div>
                        <div className="summary-content">
                            <p className="summary-value">{totalProducts}</p>
                            <p className="summary-label">Total Products</p>
                            <p className="summary-sub">{lowStockCount} low stock</p>
                        </div>
                    </div>
                    <div className="summary-card">
                        <div className="summary-top">
                            <div className="summary-icon users">
                                <UsersIcon size={24} strokeWidth={1.9} />
                            </div>
                        </div>
                        <div className="summary-content">
                            <p className="summary-value">{registeredUsers}</p>
                            <p className="summary-label">Registered Users</p>
                        </div>
                    </div>
                </div>

                {lowStockCount > 0 && (
                    <section className="inventory-alert">
                        <div className="alert-icon">!</div>
                        <div className="alert-content">
                            <p className="alert-title">Inventory Alerts</p>
                            <p className="alert-text">
                                {lowStockCount} products have low stock (less than 10 units)
                            </p>
                        </div>
                    </section>
                )}

                <section className="admin-section">
                    <h2 className="section-title">Recent Orders</h2>
                    <div className="card">
                        {recentOrders.length === 0 ? (
                            <p className="empty-text">No recent orders yet.</p>
                        ) : (
                            <ul className="orders-list">
                                {recentOrders.map((order) => (
                                    <li key={order.id} className="order-row">
                                        <div className="order-main">
                                            <p className="order-id">Order #{order.id}</p>
                                            <p className="order-meta">
                                                {new Date(order.created_at).toLocaleDateString()} •{' '}
                                                {order.items_count ?? order.items?.length ?? 0} items
                                            </p>
                                        </div>
                                        <div className="order-side">
                                            <p className="order-amount">
                                                ₱{Number(order.total_amount ?? 0).toFixed(2)}
                                            </p>
                                            <span className={`status-pill ${order.status || 'pending'}`}>
                                                {order.status ?? 'pending'}
                                            </span>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                </section>

                <section className="admin-section">
                    <h2 className="section-title">Low Stock Products</h2>
                    <div className="card">
                        {productSummary.lowStockProducts.length === 0 ? (
                            <p className="empty-text">No products are currently low on stock.</p>
                        ) : (
                            <ul className="low-stock-list">
                                {productSummary.lowStockProducts.map((product) => (
                                    <li key={product.id} className="low-stock-row">
                                        <div className="product-thumb">
                                            {product.image_url && (
                                                <img src={product.image_url} alt={product.name} />
                                            )}
                                        </div>
                                        <div className="product-main">
                                            <p className="product-name">{product.name}</p>
                                            <p className="product-stock">Only {product.stock} left</p>
                                        </div>
                                        <button type="button" className="update-link" onClick={() => navigate('/admin/products')}>
                                            Update Stock
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                </section>
            </main>
        </div>
    );
}

export default AdminDashboard;

