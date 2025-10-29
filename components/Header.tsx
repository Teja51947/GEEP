import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { UserRole, Notification, User } from '../types';
import * as api from '../services/apiService';

const getRoleBadgeClass = (role?: UserRole) => {
    switch (role) {
        case UserRole.Admin:
            return 'bg-purple-100 text-purple-800';
        case UserRole.Teacher:
            return 'bg-blue-100 text-blue-800';
        default:
            // For system messages like 'GreenVerse Bot'
            return 'bg-gray-100 text-gray-700';
    }
};

const NotificationBell: React.FC = () => {
    const { user } = useAuth();
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [isOpen, setIsOpen] = useState(false);

    const loadNotifications = useCallback(async () => {
        if (user) {
            const userNotifications = await api.fetchUserNotifications(user.id);
            setNotifications(userNotifications);
        }
    }, [user]);

    useEffect(() => {
        loadNotifications();
        const interval = setInterval(loadNotifications, 30000); // Poll for new notifications every 30 seconds
        return () => clearInterval(interval);
    }, [loadNotifications]);

    const unreadCount = notifications.filter(n => !n.read).length;

    const handleMarkAsRead = async (notificationIds: string[]) => {
        if (!user) return;
        await api.markNotificationsAsRead(user.id, notificationIds);
        setNotifications(prev => 
            prev.map(n => notificationIds.includes(n.id) ? { ...n, read: true } : n)
        );
    };

    const handleMarkAllRead = () => {
        const unreadIds = notifications.filter(n => !n.read).map(n => n.id);
        if (unreadIds.length > 0) {
            handleMarkAsRead(unreadIds);
        }
    };

    return (
        <div className="relative">
            <button onClick={() => setIsOpen(!isOpen)} className="relative text-gray-600 hover:text-brand-teal focus:outline-none">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                </svg>
                {unreadCount > 0 && (
                    <span className="absolute top-0 right-0 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-red-100 transform translate-x-1/2 -translate-y-1/2 bg-red-600 rounded-full">
                        {unreadCount}
                    </span>
                )}
            </button>
            {isOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-lg overflow-hidden z-20 animate-fade-in-up">
                    <div className="py-2 px-4 flex justify-between items-center border-b">
                        <h4 className="text-lg font-semibold text-gray-dark">Notifications</h4>
                        <button onClick={handleMarkAllRead} className="text-sm text-brand-teal hover:underline disabled:text-gray-400" disabled={unreadCount === 0}>
                            Mark all as read
                        </button>
                    </div>
                    <div className="max-h-96 overflow-y-auto">
                        {notifications.length > 0 ? (
                            notifications.map(n => (
                                <div key={n.id} onClick={() => !n.read && handleMarkAsRead([n.id])} className={`p-4 border-b border-gray-100 cursor-pointer ${!n.read ? 'bg-teal-50' : 'hover:bg-gray-50'}`}>
                                    <p className="text-sm text-gray-700">{n.message}</p>
                                    {n.senderName && (
                                        <div className="flex items-center gap-2 mt-2">
                                            <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${getRoleBadgeClass(n.senderRole)}`}>
                                                From: {n.senderName}
                                            </span>
                                        </div>
                                    )}
                                    <p className="text-xs text-gray-400 mt-1">{new Date(n.timestamp).toLocaleString()}</p>
                                </div>
                            ))
                        ) : (
                            <p className="p-4 text-center text-gray-500">No notifications yet.</p>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

const NavLink: React.FC<{ to: string; icon: string; label: string }> = ({ to, icon, label }) => (
    <Link to={to} className="flex items-center gap-2 text-gray-600 hover:text-brand-teal transition-colors font-medium">
        <span className="text-xl">{icon}</span>
        <span>{label}</span>
    </Link>
);

const Header: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="header-glass shadow-sm sticky top-0 z-50 border-b border-gray-200/50">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex-shrink-0">
            <Link to={user ? "/dashboard" : "/"} className="text-2xl font-bold text-green-primary hover:text-brand-teal transition-colors">
              GreenVerse 🌱
            </Link>
          </div>
          <nav className="hidden md:flex items-center space-x-8">
            {user ? (
              <>
                <NavLink to="/dashboard" icon="🏠" label="Dashboard" />
                <NavLink to="/leaderboard" icon="🏆" label="Leaderboard" />
                <NavLink to="/profile" icon="👤" label="Profile" />
                {user.role === UserRole.Student && <NavLink to="/quizzes" icon="❓" label="Quizzes" />}
                {user.role === UserRole.Student && <NavLink to="/games" icon="🎮" label="Games" />}
              </>
            ) : null}
          </nav>
          <div className="flex items-center space-x-4">
            {user ? (
             <>
                <NotificationBell />
                <button
                    onClick={handleLogout}
                    className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 transition-transform duration-200"
                >
                    Logout
                </button>
             </>
            ) : (
              <div className="space-x-2">
                <Link to="/login" className="text-gray-600 hover:text-brand-teal transition px-3 py-2 font-medium">
                  Login
                </Link>
                <Link to="/signup" className="bg-brand-teal text-white px-4 py-2 rounded-lg hover:bg-teal-600 transition-colors font-semibold">
                  Get Started
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;