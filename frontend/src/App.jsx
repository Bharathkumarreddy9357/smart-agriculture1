import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';
import { FavoriteProvider } from './context/FavoriteContext';

// Core Layout components
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import Footer from './components/Footer';

// Pages
import LandingPage from './pages/LandingPage';
import AboutPage from './pages/AboutPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';

// Farmer Pages
import FarmerDashboard from './pages/FarmerDashboard';
import FarmProfile from './pages/FarmProfile';
import AIAdvisor from './pages/AIAdvisor';
import EquipmentExplore from './pages/EquipmentExplore';
import EquipmentDetail from './pages/EquipmentDetail';
import BookEquipment from './pages/BookEquipment';
import FarmerBookings from './pages/FarmerBookings';
import BookingDetails from './pages/BookingDetails';
import FavoritesPage from './pages/FavoritesPage';
import NotificationsPage from './pages/NotificationsPage';
import FeedbackRatingsPage from './pages/FeedbackRatingsPage';

// Owner Pages
import OwnerDashboard from './pages/OwnerDashboard';
import OwnerEquipment from './pages/OwnerEquipment';
import AddEditEquipment from './pages/AddEditEquipment';
import OwnerBookings from './pages/OwnerBookings';
import OwnerBookingDetails from './pages/OwnerBookingDetails';
import OwnerEarnings from './pages/OwnerEarnings';
import OwnerProfile from './pages/OwnerProfile';
import OwnerReviewsPage from './pages/OwnerReviewsPage';

// Admin Pages
import AdminDashboard from './pages/AdminDashboard';
import AdminUsers from './pages/AdminUsers';
import AdminEquipment from './pages/AdminEquipment';
import AdminBookings from './pages/AdminBookings';
import AdminPayments from './pages/AdminPayments';

// Private Route Helper
const PrivateRoute = ({ children, allowedRoles = [] }) => {
  const { isAuthenticated, user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-agri-600"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    // Redirect unauthorized roles back to general dashboards
    if (user.role === 'admin') return <Navigate to="/admin/dashboard" replace />;
    if (user.role === 'owner') return <Navigate to="/owner/dashboard" replace />;
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

// Route wrapper that injects layout shell
const LayoutWrapper = ({ component: Component, useSidebar = false, allowedRoles = [] }) => {
  const WrappedComponent = () => {
    const content = <Component />;
    return allowedRoles.length > 0 ? (
      <PrivateRoute allowedRoles={allowedRoles}>{content}</PrivateRoute>
    ) : (
      content
    );
  };

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <div className="flex-1 flex bg-[#f7f9f7]">
        {useSidebar && <Sidebar />}
        <main className="flex-1 min-w-0 bg-[#f7f9f7]">
          <WrappedComponent />
        </main>
      </div>
      <Footer />
    </div>
  );
};

function App() {
  return (
    <AuthProvider>
      <NotificationProvider>
        <FavoriteProvider>
          <Router>
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<LayoutWrapper component={LandingPage} />} />
              <Route path="/about" element={<LayoutWrapper component={AboutPage} />} />
              <Route path="/login" element={<LayoutWrapper component={LoginPage} />} />
              <Route path="/register" element={<LayoutWrapper component={RegisterPage} />} />

              {/* Farmer Protected Routes */}
              <Route
                path="/dashboard"
                element={<LayoutWrapper component={FarmerDashboard} useSidebar={true} allowedRoles={['farmer', 'driver']} />}
              />
              <Route
                path="/profile"
                element={<LayoutWrapper component={FarmProfile} useSidebar={true} allowedRoles={['farmer']} />}
              />
              <Route
                path="/ai-advisor"
                element={<LayoutWrapper component={AIAdvisor} useSidebar={true} allowedRoles={['farmer']} />}
              />
              <Route
                path="/equipment"
                element={<LayoutWrapper component={EquipmentExplore} useSidebar={true} allowedRoles={['farmer']} />}
              />
              <Route
                path="/equipment/:id"
                element={<LayoutWrapper component={EquipmentDetail} useSidebar={true} allowedRoles={['farmer']} />}
              />
              <Route
                path="/book/:equipmentId"
                element={<LayoutWrapper component={BookEquipment} useSidebar={true} allowedRoles={['farmer']} />}
              />
              <Route
                path="/bookings"
                element={<LayoutWrapper component={FarmerBookings} useSidebar={true} allowedRoles={['farmer']} />}
              />
              <Route
                path="/bookings/:id"
                element={<LayoutWrapper component={BookingDetails} useSidebar={true} allowedRoles={['farmer', 'driver']} />}
              />
              <Route
                path="/favorites"
                element={<LayoutWrapper component={FavoritesPage} useSidebar={true} allowedRoles={['farmer']} />}
              />
              <Route
                path="/notifications"
                element={<LayoutWrapper component={NotificationsPage} useSidebar={true} allowedRoles={['farmer', 'owner']} />}
              />

              {/* Owner Protected Routes */}
              <Route
                path="/owner/dashboard"
                element={<LayoutWrapper component={OwnerDashboard} useSidebar={true} allowedRoles={['owner']} />}
              />
              <Route
                path="/owner/equipment"
                element={<LayoutWrapper component={OwnerEquipment} useSidebar={true} allowedRoles={['owner']} />}
              />
              <Route
                path="/owner/equipment/add"
                element={<LayoutWrapper component={AddEditEquipment} useSidebar={true} allowedRoles={['owner']} />}
              />
              <Route
                path="/owner/equipment/edit/:id"
                element={<LayoutWrapper component={AddEditEquipment} useSidebar={true} allowedRoles={['owner']} />}
              />
              <Route
                path="/owner/bookings"
                element={<LayoutWrapper component={OwnerBookings} useSidebar={true} allowedRoles={['owner']} />}
              />
              <Route
                path="/owner/bookings/:id"
                element={<LayoutWrapper component={OwnerBookingDetails} useSidebar={true} allowedRoles={['owner']} />}
              />
              <Route
                path="/owner/earnings"
                element={<LayoutWrapper component={OwnerEarnings} useSidebar={true} allowedRoles={['owner']} />}
              />
              <Route
                path="/owner/reviews"
                element={<LayoutWrapper component={OwnerReviewsPage} useSidebar={true} allowedRoles={['owner']} />}
              />
              <Route
                path="/owner/notifications"
                element={<LayoutWrapper component={NotificationsPage} useSidebar={true} allowedRoles={['owner']} />}
              />
              <Route
                path="/owner/profile"
                element={<LayoutWrapper component={OwnerProfile} useSidebar={true} allowedRoles={['owner']} />}
              />

              {/* Admin Protected Routes */}
              <Route
                path="/admin/dashboard"
                element={<LayoutWrapper component={AdminDashboard} useSidebar={true} allowedRoles={['admin']} />}
              />
              <Route
                path="/admin/users"
                element={<LayoutWrapper component={AdminUsers} useSidebar={true} allowedRoles={['admin']} />}
              />
              <Route
                path="/admin/equipment"
                element={<LayoutWrapper component={AdminEquipment} useSidebar={true} allowedRoles={['admin']} />}
              />
              <Route
                path="/admin/bookings"
                element={<LayoutWrapper component={AdminBookings} useSidebar={true} allowedRoles={['admin']} />}
              />
              <Route
                path="/admin/payments"
                element={<LayoutWrapper component={AdminPayments} useSidebar={true} allowedRoles={['admin']} />}
              />

              {/* Catch-all Redirect */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Router>
        </FavoriteProvider>
      </NotificationProvider>
    </AuthProvider>
  );
}

export default App;
