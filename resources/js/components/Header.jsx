import React, { useContext, useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
    Dumbbell,
    ShoppingCart,
    Bell,
    User,
    ChevronDown,
    LogOut,
} from 'lucide-react';
import { AuthContext } from '../contexts/AuthContext';
import { CartContext } from '../contexts/CartContext';
import notificationService from '../services/notificationService';
import '../../sass/styles/Header.scss';

const NOTIFICATIONS_CACHE_KEY = 'fitgear_notifications_cache';

const loadCachedNotifications = () => {
    try {
        const cached = localStorage.getItem(NOTIFICATIONS_CACHE_KEY);
        if (!cached) return { notifications: [], unreadCount: 0 };
        return JSON.parse(cached);
    } catch (error) {
        return { notifications: [], unreadCount: 0 };
    }
};

function Header() {
    const { isLoggedIn, user, logout } = useContext(AuthContext);
    const { cart, getCartItemCount } = useContext(CartContext);
    const [showUserMenu, setShowUserMenu] = useState(false);
    const [showNotificationMenu, setShowNotificationMenu] = useState(false);
    const cachedNotifications = loadCachedNotifications();
    const [notifications, setNotifications] = useState(cachedNotifications.notifications || []);
    const [unreadCount, setUnreadCount] = useState(cachedNotifications.unreadCount || 0);
    const [notificationsLoaded, setNotificationsLoaded] = useState(
        (cachedNotifications.notifications || []).length > 0 || (cachedNotifications.unreadCount || 0) > 0
    );
    const userMenuRef = useRef(null);
    const notificationMenuRef = useRef(null);
    const location = useLocation();
    const isHome = location.pathname === '/';

    const fetchNotifications = async () => {
        if (!isLoggedIn) {
            setNotifications([]);
            setUnreadCount(0);
            setNotificationsLoaded(true);
            try {
                localStorage.removeItem(NOTIFICATIONS_CACHE_KEY);
            } catch (error) {
                // Ignore storage write failures.
            }
            return;
        }

        try {
            const data = await notificationService.getNotifications(1, 8);
            const nextNotifications = data.data || [];
            const nextUnreadCount = data.unread_count || 0;

            setNotifications(nextNotifications);
            setUnreadCount(nextUnreadCount);
            setNotificationsLoaded(true);

            try {
                localStorage.setItem(
                    NOTIFICATIONS_CACHE_KEY,
                    JSON.stringify({ notifications: nextNotifications, unreadCount: nextUnreadCount })
                );
            } catch (error) {
                // Ignore storage write failures.
            }
        } catch (error) {
            console.error('Error fetching notifications:', error);
        }
    };

    const handleLogout = async () => {
        setShowUserMenu(false);
        await logout();
        window.location.href = '/';
    };

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (userMenuRef.current && !userMenuRef.current.contains(event.target)) {
                setShowUserMenu(false);
            }

            if (notificationMenuRef.current && !notificationMenuRef.current.contains(event.target)) {
                setShowNotificationMenu(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    useEffect(() => {
        fetchNotifications();

        if (!isLoggedIn) {
            return undefined;
        }

        const intervalId = setInterval(fetchNotifications, 20000);
        return () => clearInterval(intervalId);
    }, [isLoggedIn]);

    const handleNotificationClick = async (notification) => {
        if (!notification.read_at) {
            await notificationService.markAsRead(notification.id);
            await fetchNotifications();
        }

        if (notification.data?.order_id) {
            window.location.href = `/orders/${notification.data.order_id}`;
            return;
        }

        setShowNotificationMenu(false);
    };

    const handleMarkAllNotificationsAsRead = async () => {
        await notificationService.markAllAsRead();
        await fetchNotifications();
    };

    return (
        <header className="header">
            <div className="header-container">
                <Link to="/" className="header-logo">
                    <Dumbbell className="logo-icon" size={22} strokeWidth={2.2} aria-hidden="true" />
                    <span className="logo-text">FitGear</span>
                </Link>

                <div className="header-right">
                    <nav className="header-nav">
                        <Link to="/products" className="nav-link">
                            Shop
                        </Link>
                        <Link to="/orders" className="nav-link">
                            Orders
                        </Link>
                    </nav>

                    <div className="header-icons">
                        <Link to="/cart" className="icon-button cart-button">
                            <ShoppingCart className="icon" size={20} strokeWidth={2.1} aria-hidden="true" />
                            {getCartItemCount() > 0 && <span className="icon-badge">{getCartItemCount()}</span>}
                        </Link>

                        {isLoggedIn && (
                            <div
                                ref={notificationMenuRef}
                                className="icon-button notification-button"
                                role="button"
                                tabIndex={0}
                                aria-label="Notifications"
                                onClick={() => setShowNotificationMenu((open) => !open)}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter' || e.key === ' ') {
                                        e.preventDefault();
                                        setShowNotificationMenu((open) => !open);
                                    }
                                }}
                            >
                                <Bell className="icon" size={20} strokeWidth={2.1} aria-hidden="true" />
                                {unreadCount > 0 && (
                                    <span className="icon-badge">{unreadCount > 99 ? '99+' : unreadCount}</span>
                                )}

                                {showNotificationMenu && (
                                    <div className="notification-menu">
                                        <div className="notification-menu-header">
                                            <span>Notifications</span>
                                            {unreadCount > 0 && (
                                                <button
                                                    type="button"
                                                    className="mark-all-read"
                                                    onClick={handleMarkAllNotificationsAsRead}
                                                >
                                                    Mark all read
                                                </button>
                                            )}
                                        </div>

                                        {!notificationsLoaded ? null : notifications.length === 0 ? (
                                            <div className="notification-empty">No notifications yet</div>
                                        ) : (
                                            notifications.map((notification) => (
                                                <button
                                                    key={notification.id}
                                                    type="button"
                                                    className={`notification-item ${notification.read_at ? '' : 'unread'}`}
                                                    onClick={() => handleNotificationClick(notification)}
                                                >
                                                    <span className="notification-title">
                                                        {notification.data?.title || 'Notification'}
                                                    </span>
                                                    <span className="notification-message">
                                                        {notification.data?.message || ''}
                                                    </span>
                                                </button>
                                            ))
                                        )}
                                    </div>
                                )}
                            </div>
                        )}

                        {!isLoggedIn ? (
                            <Link to="/login" className="sign-in-button">
                                Sign In
                            </Link>
                        ) : (
                            <div
                                ref={userMenuRef}
                                className="icon-button user-button"
                                role="button"
                                tabIndex={0}
                                aria-label="Account menu"
                                onClick={() => setShowUserMenu((open) => !open)}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter' || e.key === ' ') {
                                        e.preventDefault();
                                        setShowUserMenu((open) => !open);
                                    }
                                }}
                            >
                                <User className="icon" size={20} strokeWidth={2.1} aria-hidden="true" />
                                <ChevronDown className="caret" size={15} strokeWidth={2.1} aria-hidden="true" />

                                {showUserMenu && (
                                    <div className="user-menu">
                                        <Link
                                            to="/profile"
                                            className="user-menu-item"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                setShowUserMenu(false);
                                            }}
                                        >
                                            <User className="menu-icon" size={16} strokeWidth={2} aria-hidden="true" />
                                            <span>My Account</span>
                                        </Link>
                                        <button
                                            type="button"
                                            className="user-menu-item logout-item"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                handleLogout();
                                            }}
                                        >
                                            <LogOut className="menu-icon" size={16} strokeWidth={2} aria-hidden="true" />
                                            <span>Logout</span>
                                        </button>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </header>
    );
}

export default Header;

