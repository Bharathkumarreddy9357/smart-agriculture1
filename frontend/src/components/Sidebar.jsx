import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';
import {
  LayoutDashboard, User, Brain, Search, CalendarDays,
  Heart, Bell, Settings, PlusSquare, BadgeCent,
  Users, CheckSquare, Star
} from 'lucide-react';

const Sidebar = () => {
  const { user } = useAuth();
  const { unreadCount } = useNotifications();
  if (!user) return null;

  const farmerLinks = [
    { to: '/dashboard',      label: 'Dashboard',       icon: LayoutDashboard },
    { to: '/profile',        label: 'My Farm Profile', icon: User },
    { to: '/ai-advisor',     label: 'AI Advisor',      icon: Brain },
    { to: '/equipment',      label: 'Find Equipment',  icon: Search },
    { to: '/bookings',       label: 'My Bookings',     icon: CalendarDays },
    { to: '/favorites',      label: 'Favorites',       icon: Heart },
    { to: '/notifications',  label: 'Notifications',   icon: Bell, badge: true }
  ];

  const ownerLinks = [
    { to: '/owner/dashboard',      label: 'Dashboard',       icon: LayoutDashboard },
    { to: '/owner/equipment',      label: 'My Equipment',    icon: Settings },
    { to: '/owner/equipment/add',  label: 'Add Equipment',   icon: PlusSquare },
    { to: '/owner/bookings',       label: 'Manage Bookings', icon: CalendarDays },
    { to: '/owner/earnings',       label: 'Earnings',        icon: BadgeCent },
    { to: '/owner/reviews',        label: 'Reviews',         icon: Star },
    { to: '/owner/notifications',  label: 'Notifications',   icon: Bell, badge: true },
    { to: '/owner/profile',        label: 'Profile',         icon: User }
  ];

  const adminLinks = [
    { to: '/admin/dashboard', label: 'Dashboard',        icon: LayoutDashboard },
    { to: '/admin/users',     label: 'Manage Users',     icon: Users },
    { to: '/admin/equipment', label: 'Approve Equipment',icon: CheckSquare },
    { to: '/admin/bookings',  label: 'All Bookings',     icon: CalendarDays },
    { to: '/admin/payments',  label: 'Payments Ledgers', icon: BadgeCent }
  ];

  let links = [];
  if (user.role === 'farmer')      links = farmerLinks;
  else if (user.role === 'owner')  links = ownerLinks;
  else if (user.role === 'admin')  links = adminLinks;

  return (
    <aside className="w-64 bg-white border-r border-agri-100 min-h-screen shrink-0 hidden md:block">
      <div className="p-6">
        <div className="flex items-center space-x-3 bg-agri-50 p-3 rounded-2xl border border-agri-100/50">
          <div className="bg-agri-600 h-10 w-10 rounded-full flex items-center justify-center text-white font-bold font-outfit uppercase">
            {user.name.charAt(0)}
          </div>
          <div className="overflow-hidden">
            <h4 className="font-bold text-sm text-agri-950 truncate">{user.name}</h4>
            <p className="text-xs text-agri-600 capitalize font-medium">{user.role}</p>
          </div>
        </div>
      </div>

      <nav className="px-4 space-y-1">
        {links.map((link) => {
          const Icon = link.icon;
          return (
            <NavLink
              key={link.to}
              to={link.to}
              end={['/dashboard', '/owner/dashboard', '/admin/dashboard'].includes(link.to)}
              className={({ isActive }) =>
                `flex items-center justify-between px-4 py-3 rounded-xl text-sm font-semibold transition duration-150 ${
                  isActive
                    ? 'bg-agri-600 text-white shadow-md shadow-agri-100'
                    : 'text-gray-600 hover:bg-agri-50 hover:text-agri-700'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <div className="flex items-center space-x-3">
                    <Icon className="h-5 w-5" />
                    <span>{link.label}</span>
                  </div>
                  {/* Notification badge */}
                  {link.badge && unreadCount > 0 && (
                    <span className={`text-[10px] font-extrabold px-1.5 py-0.5 rounded-full min-w-[18px] text-center ${
                      isActive ? 'bg-white text-agri-700' : 'bg-agri-600 text-white'
                    }`}>
                      {unreadCount > 99 ? '99+' : unreadCount}
                    </span>
                  )}
                </>
              )}
            </NavLink>
          );
        })}
      </nav>
    </aside>
  );
};

export default Sidebar;
