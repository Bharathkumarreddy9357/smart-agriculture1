import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import EquipmentCard from '../components/EquipmentCard';
import {
  Calendar,
  IndianRupee,
  Activity,
  Heart,
  Brain,
  ChevronRight,
  Loader
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Legend
} from 'recharts';

const FarmerDashboard = () => {
  const { user, farmerProfile } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, [farmerProfile]);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      // 1. Fetch bookings
      const bookingsRes = await api.get('/bookings');
      if (bookingsRes.data.success) {
        setBookings(bookingsRes.data.data);
      }

      // 2. Fetch AI Recommendations based on farmer profile
      if (farmerProfile) {
        const recRes = await api.post('/recommendations', {
          crop: farmerProfile.preferredCrops?.[0] || 'Paddy',
          landSize: farmerProfile.landSize || 5,
          latitude: farmerProfile.coordinates?.[1] || 13.1500,
          longitude: farmerProfile.coordinates?.[0] || 80.0000
        });
        if (recRes.data.success) {
          setRecommendations(recRes.data.data.slice(0, 3)); // show top 3
        }
      }
    } catch (err) {
      console.error('Error fetching dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  // Calculations
  const completedBookings = bookings.filter((b) => b.bookingStatus === 'completed');
  const activeBooking = bookings.find((b) => b.bookingStatus === 'in-progress');
  const upcomingBooking = bookings.find((b) => b.bookingStatus === 'confirmed' || b.bookingStatus === 'pending');
  
  const totalSpent = completedBookings.reduce((acc, curr) => acc + curr.totalAmount, 0);

  // Prepare chart data (monthly spending & activity)
  const getChartData = () => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const data = months.map((m) => ({ name: m, spending: 0, bookings: 0 }));

    bookings.forEach((b) => {
      if (b.bookingStatus === 'completed' || b.bookingStatus === 'confirmed' || b.bookingStatus === 'in-progress') {
        const monthIdx = new Date(b.startDate).getMonth();
        data[monthIdx].bookings += 1;
        data[monthIdx].spending += b.totalAmount;
      }
    });

    // filter only up to current month for cleaner display
    const currentMonth = new Date().getMonth();
    return data.slice(0, currentMonth + 1);
  };

  const chartData = getChartData();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[70vh]">
        <Loader className="h-8 w-8 text-agri-600 animate-spin" />
      </div>
    );
  }

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      {/* Welcome header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-gradient-to-r from-agri-600 to-agri-700 p-8 rounded-[2.5rem] text-white shadow-xl">
        <div>
          <h1 className="text-3xl font-extrabold font-outfit">Welcome, {user?.name}!</h1>
          <p className="text-agri-100 text-sm mt-1">
            Farm: {farmerProfile?.farmName || 'No Farm Name Added'} • Size: {farmerProfile?.landSize || 0} {farmerProfile?.landUnit || 'acres'}
          </p>
        </div>
        <Link
          to="/ai-advisor"
          className="mt-4 md:mt-0 bg-white text-agri-700 font-extrabold px-6 py-3 rounded-2xl flex items-center space-x-2 shadow-lg hover:bg-agri-50 transition"
        >
          <Brain className="h-5 w-5 text-agri-600" />
          <span>Ask AI Advisor</span>
        </Link>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-3xl border border-gray-100 flex items-center space-x-4 shadow-sm">
          <div className="p-4 bg-agri-50 rounded-2xl text-agri-600">
            <Calendar className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-gray-400 font-bold uppercase tracking-wider">Total Bookings</p>
            <p className="text-2xl font-extrabold text-gray-900 font-outfit">{bookings.length}</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-gray-100 flex items-center space-x-4 shadow-sm">
          <div className="p-4 bg-earth-50 rounded-2xl text-earth-600">
            <IndianRupee className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-gray-400 font-bold uppercase tracking-wider">Total Spent</p>
            <p className="text-2xl font-extrabold text-gray-900 font-outfit">₹{totalSpent.toLocaleString()}</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-gray-100 flex items-center space-x-4 shadow-sm">
          <div className="p-4 bg-red-55/10 rounded-2xl text-red-600">
            <Heart className="h-6 w-6 fill-red-50" />
          </div>
          <div>
            <p className="text-xs text-gray-400 font-bold uppercase tracking-wider">Active Bookings</p>
            <p className="text-2xl font-extrabold text-gray-900 font-outfit">
              {bookings.filter((b) => b.bookingStatus === 'in-progress').length}
            </p>
          </div>
        </div>
      </div>

      {/* Main dashboard splits */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left: Active/Upcoming bookings */}
        <div className="lg:col-span-2 space-y-6">
          {/* Active Booking Card */}
          {activeBooking && (
            <div className="bg-gradient-to-br from-indigo-50 to-white p-6 rounded-3xl border border-indigo-100 shadow-sm">
              <span className="bg-indigo-600 text-white text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider">
                Active Rental In-Progress
              </span>
              <h3 className="font-extrabold text-lg text-indigo-950 mt-3">{activeBooking.equipmentId?.name}</h3>
              <p className="text-xs text-gray-500 mt-1">Owner: {activeBooking.ownerId?.name} • Contact: {activeBooking.ownerId?.phone}</p>
              <div className="flex justify-between items-center mt-6">
                <span className="text-xs font-semibold text-indigo-700">Service started on {new Date(activeBooking.startDate).toLocaleDateString()}</span>
                <Link to={`/bookings/${activeBooking._id}`} className="text-xs font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1">
                  <span>Track Status</span>
                  <ChevronRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          )}

          {/* Upcoming Booking Card */}
          {upcomingBooking && !activeBooking && (
            <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
              <span className="bg-amber-100 text-amber-800 text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider">
                Upcoming Reservation
              </span>
              <h3 className="font-extrabold text-lg text-gray-900 mt-3">{upcomingBooking.equipmentId?.name}</h3>
              <p className="text-xs text-gray-500 mt-1">Date: {new Date(upcomingBooking.startDate).toLocaleDateString()} • {upcomingBooking.startTime} - {upcomingBooking.endTime}</p>
              <div className="flex justify-between items-center mt-6">
                <span className="text-xs font-semibold text-gray-700">Status: {upcomingBooking.bookingStatus}</span>
                <Link to={`/bookings/${upcomingBooking._id}`} className="text-xs font-bold text-agri-600 hover:text-agri-800 flex items-center gap-1">
                  <span>View Details</span>
                  <ChevronRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          )}

          {/* If no bookings */}
          {!activeBooking && !upcomingBooking && (
            <div className="bg-white p-8 rounded-[2rem] border border-gray-100 text-center shadow-sm">
              <p className="text-gray-400 text-sm">No active or upcoming bookings found.</p>
              <Link to="/equipment" className="text-agri-600 hover:text-agri-700 font-bold text-xs inline-block mt-3">
                Find available machinery to rent →
              </Link>
            </div>
          )}

          {/* Charts panel */}
          <div className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm space-y-6">
            <h3 className="font-bold text-gray-900">Spending & Booking Activity Trends</h3>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="colorSpend" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#4a8f5e" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="#4a8f5e" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip formatter={(value) => [`₹${value}`, 'Spending']} />
                  <Area type="monotone" dataKey="spending" stroke="#4a8f5e" strokeWidth={2} fillOpacity={1} fill="url(#colorSpend)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Right: AI recommendations list */}
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm">
            <h3 className="font-bold text-gray-900 mb-6 flex items-center space-x-1.5">
              <Brain className="h-5 w-5 text-agri-600" />
              <span>AI Recommended Machinery</span>
            </h3>

            {recommendations.length === 0 ? (
              <div className="text-center p-6 text-xs text-gray-400">
                Setup crops/coordinates on profile to generate recommendations.
              </div>
            ) : (
              <div className="space-y-4">
                {recommendations.map((rec) => (
                  <div key={rec.equipment._id} className="border border-gray-100 p-4 rounded-2xl hover:border-agri-200 transition duration-150 relative">
                    <span className="absolute top-4 right-4 bg-agri-100 text-agri-800 text-[10px] font-bold px-2 py-0.5 rounded-md">
                      {rec.recommendationScore}% Match
                    </span>
                    <h4 className="font-bold text-sm text-agri-950 pr-16 truncate">{rec.equipment.name}</h4>
                    <p className="text-xs text-gray-400 mt-0.5">{rec.equipment.category}</p>
                    <p className="text-xs text-agri-600 mt-2 font-medium">📍 {rec.distance} km away</p>
                    <div className="mt-4 flex justify-between items-center">
                      <span className="font-extrabold text-sm text-agri-900 font-outfit">₹{rec.equipment.pricePerHour}/hr</span>
                      <Link
                        to={`/equipment/${rec.equipment._id}`}
                        className="bg-agri-600 text-white font-bold text-xs px-3 py-1.5 rounded-lg hover:bg-agri-700"
                      >
                        Book
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default FarmerDashboard;
