import React, { useContext, useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
    Dumbbell,
    Bell,
    User,
    ChevronDown,
    LogOut,
} from 'lucide-react';
import { AuthContext } from '../contexts/AuthContext';
import notificationService from '../services/notificationService';
import '../../sass/styles/AdminHeader.scss';

const NOTIFICATIONS_CACHE_KEY = 'fitgear_admin_notifications_cache';

const loadCachedNotifications = () => {
    try {
        const cached = localStorage.getItem(NOTIFICATIONS_CACHE_KEY);
        if (!cached) return { notifications: [], unreadCount: 0 };
        return JSON.parse(cached);
    } catch (error) {
        return { notifications: [], unreadCount: 0 };
    }
};

function AdminHeader() {
    const { user, logout } = useContext(AuthContext);
    const [showMenu, setShowMenu] = useState(false);
    const [showNotificationMenu, setShowNotificationMenu] = useState(false);
    const cachedNotifications = loadCachedNotifications();
    const [notifications, setNotifications] = useState(cachedNotifications.notifications || []);
    const [unreadCount, setUnreadCount] = useState(cachedNotifications.unreadCount || 0);
    const [notificationsLoaded, setNotificationsLoaded] = useState(
        (cachedNotifications.notifications || []).length > 0 || (cachedNotifications.unreadCount || 0) > 0
    );
    const userMenuRef = useRef(null);
    const notificationMenuRef = useRef(null);

    const fetchNotifications = async () => {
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
            console.error('Error fetching admin notifications:', error);
        }
    };

    const handleLogout = async () => {
        setShowMenu(false);
        await logout();
        window.location.href = '/login';
    };

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (userMenuRef.current && !userMenuRef.current.contains(event.target)) {
                setShowMenu(false);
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
        const intervalId = setInterval(fetchNotifications, 20000);

        return () => clearInterval(intervalId);
    }, []);

    const handleNotificationClick = async (notification) => {
        if (!notification.read_at) {
            await notificationService.markAsRead(notification.id);
            await fetchNotifications();
        }

        if (notification.data?.order_id) {
            window.location.href = `/admin/orders?order=${notification.data.order_id}`;
            return;
        }

        setShowNotificationMenu(false);
    };

    const handleMarkAllNotificationsAsRead = async () => {
        await notificationService.markAllAsRead();
        await fetchNotifications();
    };

    return (
        <header className="admin-header">
            <div className="admin-header-container">
                <Link to="/admin" className="admin-header-logo">
                    <Dumbbell className="logo-icon" size={22} strokeWidth={2.2} aria-hidden="true" />
                    <span className="logo-text">FitGear</span>
                </Link>

                <div className="admin-header-right">
                    <Link to="/admin" className="admin-panel-link">
                        Admin Panel
                    </Link>

                    <div
                        ref={notificationMenuRef}
                        className="admin-notification-button"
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
                            <div className="admin-notification-menu">
                                <div className="admin-notification-menu-header">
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
                                            className={`admin-notification-item ${notification.read_at ? '' : 'unread'}`}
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

                    <div
                        ref={userMenuRef}
                        className="user-button"
                        role="button"
                        tabIndex={0}
                        aria-label="Account menu"
                        onClick={() => setShowMenu((open) => !open)}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                setShowMenu((open) => !open);
                            }
                        }}
                    >
                        <User className="icon" size={20} strokeWidth={2.1} aria-hidden="true" />
                        <ChevronDown className="caret" size={15} strokeWidth={2.1} aria-hidden="true" />

                        {showMenu && (
                            <div className="user-menu">
                                <Link
                                    to="/admin/profile"
                                    className="user-menu-item"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        setShowMenu(false);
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
                </div>
            </div>
        </header>
    );
}

export default AdminHeader;
