import React from 'react';
import { useNotifications } from '../context/NotificationContext';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Bell, BellOff, Check, Loader } from 'lucide-react';

const NotificationsPage = () => {
  const { notifications, markAsRead } = useNotifications();
  const { user } = useAuth();
  const navigate = useNavigate();

  const handleNotificationClick = (n) => {
    markAsRead(n._id);
    if (n.bookingId) {
      navigate(user.role === 'owner' ? `/owner/bookings/${n.bookingId}` : `/bookings/${n.bookingId}`);
    }
  };

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-extrabold text-agri-950 font-outfit">Notifications</h1>
        <p className="text-sm text-gray-500 mt-1">Inbox alerts for status changes, payments, and ratings.</p>
      </div>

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
              className={`p-6 hover:bg-agri-50/50 cursor-pointer transition flex items-start space-x-4 ${
                !n.isRead ? 'bg-agri-50/30' : ''
              }`}
            >
              <div className={`p-2.5 rounded-xl shrink-0 mt-0.5 ${
                !n.isRead ? 'bg-agri-600 text-white' : 'bg-gray-100 text-gray-400'
              }`}>
                <Bell className="h-5 w-5" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-start">
                  <h4 className={`text-sm text-gray-900 ${!n.isRead ? 'font-bold' : 'font-medium'}`}>
                    {n.title}
                  </h4>
                  <span className="text-[10px] text-gray-400">
                    {new Date(n.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <p className="text-xs text-gray-600 mt-1 leading-relaxed">{n.message}</p>
                {!n.isRead && (
                  <span className="inline-flex items-center text-[10px] font-bold text-agri-700 bg-agri-50 border border-agri-100 px-2 py-0.5 rounded-md mt-2">
                    <Check className="h-3 w-3 mr-1" /> Mark Read
                  </span>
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
