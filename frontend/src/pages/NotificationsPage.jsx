import React from 'react';
import { useNotifications } from '../context/NotificationContext';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Bell, BellOff, CheckCheck, Check } from 'lucide-react';

const NotificationsPage = () => {
  const { notifications, markAsRead, markAllAsRead } = useNotifications();
  const { user } = useAuth();
  const navigate = useNavigate();

  const unreadCount = notifications.filter(n => !n.isRead).length;

  const handleNotificationClick = (n) => {
    if (!n.isRead) markAsRead(n._id);
    if (n.bookingId) {
      navigate(user.role === 'owner' ? `/owner/bookings/${n.bookingId}` : `/bookings/${n.bookingId}`);
    }
  };

  const typeColor = (type) => {
    switch (type) {
      case 'payment':  return 'bg-green-100 text-green-700';
      case 'review':   return 'bg-amber-100 text-amber-700';
      case 'booking':  return 'bg-blue-100 text-blue-700';
      default:         return 'bg-gray-100 text-gray-500';
    }
  };

  const typeIcon = (type) => {
    switch (type) {
      case 'payment':  return '💰';
      case 'review':   return '⭐';
      case 'booking':  return '📅';
      default:         return '🔔';
    }
  };

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-6">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-extrabold text-agri-950 font-outfit">Notifications</h1>
          <p className="text-sm text-gray-500 mt-1">
            {unreadCount > 0
              ? `You have ${unreadCount} unread notification${unreadCount > 1 ? 's' : ''}`
              : 'All caught up — no unread notifications'}
          </p>
        </div>

        {/* Mark All Read button — only shown when there are unread notifications */}
        {unreadCount > 0 && (
          <button
            onClick={markAllAsRead}
            className="flex items-center gap-2 bg-agri-600 hover:bg-agri-700 text-white font-bold text-sm px-5 py-2.5 rounded-2xl shadow-md transition duration-150"
          >
            <CheckCheck className="h-4 w-4" />
            Mark All Read
          </button>
        )}
      </div>

      {/* Notifications list */}
      <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-sm overflow-hidden divide-y divide-gray-100">
        {notifications.length === 0 ? (
          <div className="p-16 text-center text-gray-400 flex flex-col items-center justify-center">
            <BellOff className="h-10 w-10 text-gray-300 mb-4" />
            <h3 className="font-bold text-gray-900">Your inbox is empty</h3>
            <p className="text-xs text-gray-400 mt-1">We will notify you here when action is required.</p>
          </div>
        ) : (
          notifications.map((n) => (
            <div
              key={n._id}
              onClick={() => handleNotificationClick(n)}
              className={`p-6 hover:bg-agri-50/50 cursor-pointer transition flex items-start gap-4 ${
                !n.isRead ? 'bg-agri-50/40' : ''
              }`}
            >
              {/* Icon */}
              <div className={`h-11 w-11 rounded-2xl flex items-center justify-center text-lg shrink-0 mt-0.5 ${typeColor(n.type)}`}>
                {typeIcon(n.type)}
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-start gap-2">
                  <h4 className={`text-sm text-gray-900 ${!n.isRead ? 'font-bold' : 'font-medium'}`}>
                    {n.title}
                  </h4>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-[10px] text-gray-400 whitespace-nowrap">
                      {new Date(n.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                    </span>
                    {/* Unread dot */}
                    {!n.isRead && (
                      <span className="h-2 w-2 bg-agri-500 rounded-full shrink-0" />
                    )}
                  </div>
                </div>
                <p className="text-xs text-gray-600 mt-1 leading-relaxed">{n.message}</p>

                {/* Mark as read link (individual) */}
                {!n.isRead && (
                  <button
                    onClick={(e) => { e.stopPropagation(); markAsRead(n._id); }}
                    className="inline-flex items-center gap-1 text-[10px] font-bold text-agri-600 hover:text-agri-700 mt-2"
                  >
                    <Check className="h-3 w-3" /> Mark as read
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default NotificationsPage;
