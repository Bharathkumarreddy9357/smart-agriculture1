import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';
import { Sprout, Bell, User, LogOut, Menu, X, Brain } from 'lucide-react';

const Navbar = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const { notifications, unreadCount, markAsRead } = useNotifications();
  const [showBellMenu, setShowBellMenu] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const getDashboardLink = () => {
    if (!user) return '/';
    if (user.role === 'admin') return '/admin/dashboard';
    if (user.role === 'owner') return '/owner/dashboard';
    return '/dashboard'; // Farmer/Driver
  };

  return (
    <nav className="bg-white border-b border-agri-100 sticky top-0 z-50 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          {/* Logo */}
          <div className="flex items-center">
            <Link to="/" className="flex items-center space-x-2">
              <div className="bg-agri-600 p-2 rounded-xl text-white">
                <Sprout className="h-6 w-6" />
              </div>
              <span className="font-extrabold text-2xl tracking-tight text-agri-950 font-outfit">
                FarmEase<span className="text-agri-600">.</span>
              </span>
            </Link>
            <div className="hidden md:flex ml-10 space-x-8">
              <Link to="/equipment" className="text-gray-600 hover:text-agri-600 font-medium transition duration-150">
                Explore Equipment
              </Link>
              <Link to="/about" className="text-gray-600 hover:text-agri-600 font-medium transition duration-150">
                About Us
              </Link>
              {isAuthenticated && user?.role === 'farmer' && (
                <Link to="/ai-advisor" className="flex items-center space-x-1 text-agri-600 hover:text-agri-700 font-semibold transition duration-150">
                  <Brain className="h-4 w-4" />
                  <span>AI Advisor</span>
                </Link>
              )}
            </div>
          </div>

          {/* Right menu (Large screens) */}
          <div className="hidden md:flex items-center space-x-6">
            {isAuthenticated ? (
              <>
                {/* Notifications Bell */}
                <div className="relative">
                  <button
                    onClick={() => setShowBellMenu(!showBellMenu)}
                    className="p-2 text-gray-500 hover:text-agri-600 rounded-full hover:bg-agri-50 focus:outline-none relative transition duration-150"
                  >
                    <Bell className="h-6 w-6" />
                    {unreadCount > 0 && (
                      <span className="absolute top-1.5 right-1.5 inline-flex items-center justify-center px-2 py-0.5 text-xs font-bold leading-none text-white transform translate-x-1/2 -translate-y-1/2 bg-red-500 rounded-full">
                        {unreadCount}
                      </span>
                    )}
                  </button>

                  {/* Notifications Dropdown */}
                  {showBellMenu && (
                    <div className="origin-top-right absolute right-0 mt-2 w-80 rounded-2xl shadow-xl bg-white ring-1 ring-black ring-opacity-5 overflow-hidden z-50">
                      <div className="p-4 bg-agri-600 text-white font-semibold flex justify-between items-center">
                        <span>Notifications</span>
                        <span className="text-xs bg-white text-agri-700 px-2 py-0.5 rounded-full font-bold">
                          {unreadCount} New
                        </span>
                      </div>
                      <div className="max-h-60 overflow-y-auto divide-y divide-gray-100">
                        {notifications.length === 0 ? (
                          <div className="p-4 text-center text-sm text-gray-400">
                            No notifications yet
                          </div>
                        ) : (
                          notifications.map((n) => (
                            <div
                              key={n._id}
                              onClick={() => {
                                markAsRead(n._id);
                                if (n.bookingId) {
                                  navigate(user.role === 'owner' ? `/owner/bookings/${n.bookingId}` : `/bookings/${n.bookingId}`);
                                }
                                setShowBellMenu(false);
                              }}
                              className={`p-4 hover:bg-agri-50 cursor-pointer transition duration-150 ${
                                !n.isRead ? 'bg-agri-50/55 font-medium' : ''
                              }`}
                            >
                              <p className="text-xs text-agri-800 font-bold mb-0.5">{n.title}</p>
                              <p className="text-xs text-gray-600">{n.message}</p>
                              <p className="text-[10px] text-gray-400 mt-1">
                                {new Date(n.createdAt).toLocaleDateString()}
                              </p>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* Dashboard Link */}
                <Link
                  to={getDashboardLink()}
                  className="flex items-center space-x-1.5 text-gray-700 hover:text-agri-600 font-semibold"
                >
                  <User className="h-5 w-5 text-agri-500" />
                  <span>Dashboard ({user.name.split(' ')[0]})</span>
                </Link>

                {/* Logout */}
                <button
                  onClick={handleLogout}
                  className="flex items-center space-x-1.5 text-gray-500 hover:text-red-600 font-medium transition duration-150"
                >
                  <LogOut className="h-5 w-5" />
                  <span>Logout</span>
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="text-gray-700 hover:text-agri-600 font-semibold">
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="bg-agri-600 hover:bg-agri-700 text-white font-semibold px-5 py-2.5 rounded-xl shadow-md shadow-agri-200 transition duration-150"
                >
                  Register Now
                </Link>
              </>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="flex items-center md:hidden">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="text-gray-500 hover:text-agri-600 hover:bg-agri-50 p-2 rounded-xl focus:outline-none"
            >
              {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-t border-gray-100 py-3 px-4 space-y-3 shadow-lg">
          <Link
            to="/equipment"
            onClick={() => setMobileMenuOpen(false)}
            className="block text-gray-600 hover:text-agri-600 font-medium py-2"
          >
            Explore Equipment
          </Link>
          <Link
            to="/about"
            onClick={() => setMobileMenuOpen(false)}
            className="block text-gray-600 hover:text-agri-600 font-medium py-2"
          >
            About Us
          </Link>
          {isAuthenticated && user?.role === 'farmer' && (
            <Link
              to="/ai-advisor"
              onClick={() => setMobileMenuOpen(false)}
              className="block text-agri-600 hover:text-agri-700 font-semibold py-2"
            >
              AI Advisor
            </Link>
          )}

          <hr className="border-gray-100" />

          {isAuthenticated ? (
            <>
              <Link
                to={getDashboardLink()}
                onClick={() => setMobileMenuOpen(false)}
                className="block text-gray-700 hover:text-agri-600 font-semibold py-2"
              >
                Dashboard ({user.name})
              </Link>
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  handleLogout();
                }}
                className="flex items-center space-x-2 text-gray-500 hover:text-red-600 font-medium w-full py-2"
              >
                <LogOut className="h-5 w-5" />
                <span>Logout</span>
              </button>
            </>
          ) : (
            <div className="flex flex-col space-y-2 pt-2">
              <Link
                to="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="text-center text-gray-700 font-semibold py-2"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                onClick={() => setMobileMenuOpen(false)}
                className="text-center bg-agri-600 text-white font-semibold py-2.5 rounded-xl shadow-md"
              >
                Register Now
              </Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
};

export default Navbar;
