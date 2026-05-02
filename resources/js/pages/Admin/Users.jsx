import React, { useState, useEffect, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../../contexts/AuthContext';
import adminService from '../../services/adminService';
import { LayoutGrid, Package, ShoppingCart, Users as UsersIcon, Trash2 } from 'lucide-react';
import '../../../sass/styles/pages/Admin/Dashboard.scss';
import '../../../sass/styles/pages/Admin/AdminUsers.scss';

const ADMIN_USERS_CACHE_KEY = 'fitgear_admin_users_cache';

const loadCachedUsers = () => {
    try {
        const cached = localStorage.getItem(ADMIN_USERS_CACHE_KEY);
        return cached ? JSON.parse(cached) : null;
    } catch (error) {
        return null;
    }
};

function AdminUsers() {
    const navigate = useNavigate();
    const { isLoggedIn, user } = useContext(AuthContext);
    const cachedData = loadCachedUsers();
    const [userRows, setUserRows] = useState(cachedData?.userRows || []);

    const refreshUsers = async () => {
        const usersResponse = await adminService.getAdminUsers();
        const newUserRows = usersResponse?.data || [];
        setUserRows(newUserRows);

        try {
            localStorage.setItem(
                ADMIN_USERS_CACHE_KEY,
                JSON.stringify({
                    userRows: newUserRows,
                })
            );
        } catch (storageError) {
            // Ignore storage write failures.
        }
    };

    useEffect(() => {
        if (!isLoggedIn || user?.role !== 'admin') {
            navigate('/');
            return;
        }

        const fetchData = async () => {
            try {
                await refreshUsers();
            } catch (error) {
                console.error('Error loading admin users:', error);
                setUserRows([]);
            }
        };

        fetchData();
    }, [isLoggedIn, user, navigate]);

    const handleDeleteUser = async (row) => {
        const confirmed = window.confirm(`Delete ${row.name}? This will remove the customer and related records.`);
        if (!confirmed) return;

        try {
            await adminService.deleteAdminUser(row.id);
            await refreshUsers();
        } catch (error) {
            console.error('Error deleting user:', error);
        }
    };

    if (!isLoggedIn || user?.role !== 'admin') return null;

    return (
        <div className="admin-dashboard-page admin-users-page">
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
                    <Link to="/admin/orders" className="sidebar-link">
                        <span className="sidebar-icon"><ShoppingCart size={20} strokeWidth={1.9} /></span>
                        <span>Orders</span>
                    </Link>
                    <Link to="/admin/users" className="sidebar-link active">
                        <span className="sidebar-icon"><UsersIcon size={20} strokeWidth={1.9} /></span>
                        <span>Users</span>
                    </Link>
                </nav>
            </aside>

            <main className="admin-main admin-users-main">
                <h1 className="admin-page-title">Manage Users</h1>

                <div className="admin-users-table-card">
                    <div className="users-table-header">
                        <div className="col col-name">Name</div>
                        <div className="col col-email">Email</div>
                        <div className="col col-id">User ID</div>
                        <div className="col col-role">Role</div>
                        <div className="col col-orders">Orders</div>
                        <div className="col col-actions">Actions</div>
                    </div>

                    <div className="users-table-body">
                        {userRows.length === 0 ? (
                            <div className="empty-row">No users found.</div>
                        ) : (
                            userRows.map((row) => (
                                <div className="user-row" key={row.id}>
                                    <div className="col col-name">{row.name}</div>
                                    <div className="col col-email">{row.email}</div>
                                    <div className="col col-id">{row.id}</div>
                                    <div className="col col-role">
                                        <span className="role-pill">{row.role || 'Customer'}</span>
                                    </div>
                                    <div className="col col-orders">
                                        <div className="orders-cell">
                                            <span>
                                                {row.ordersCount} {row.ordersCount === 1 ? 'order' : 'orders'}
                                            </span>
                                            <span className="spent-text">₱{row.totalSpent.toFixed(2)} spent</span>
                                        </div>
                                    </div>
                                    <div className="col col-actions">
                                        <div className="user-actions">
                                            <button
                                                type="button"
                                                className="icon-btn delete"
                                                title="Delete user"
                                                onClick={() => handleDeleteUser(row)}
                                            >
                                                <Trash2 size={16} strokeWidth={2.2} />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
}

export default AdminUsers;
