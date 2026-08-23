import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  Settings,
  PlusSquare,
  CalendarCheck,
  Award,
  BadgeCent,
  Loader,
  TrendingUp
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
  Legend,
  Cell
} from 'recharts';

const OwnerDashboard = () => {
  const { user } = useAuth();
  
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOwnerStats();
  }, []);

  const fetchOwnerStats = async () => {
    setLoading(true);
    try {
      // Fetch bookings to extract stats dynamically
      const bookingsRes = await api.get('/bookings');
      const eqRes = await api.get('/equipment'); // We might filter by owner later on, but let's calculate based on current owner's ID
      
      const ownerBookings = bookingsRes.data.success 
        ? bookingsRes.data.data.filter((b) => b.ownerId?._id === user.id || b.ownerId === user.id)
        : [];
      
      const ownerEq = eqRes.data.success
        ? eqRes.data.data.filter((e) => e.ownerId?._id === user.id || e.ownerId === user.id)
        : [];

      // Calculate stats
      const totalEquipment = ownerEq.length;
      const activeEquipment = ownerEq.filter((e) => e.availabilityStatus === 'available').length;
      const pendingBookings = ownerBookings.filter((b) => b.bookingStatus === 'pending').length;
      const confirmedBookings = ownerBookings.filter((b) => b.bookingStatus === 'confirmed').length;
      const completedJobs = ownerBookings.filter((b) => b.bookingStatus === 'completed').length;
      
      // Calculate earnings from completed or confirmed/paid bookings
      const completedBookings = ownerBookings.filter((b) => b.bookingStatus === 'completed' && b.paymentStatus === 'paid');
      const totalEarnings = completedBookings.reduce((acc, curr) => acc + curr.totalAmount, 0);

      // Average rating of owned equipment
      const ratedEq = ownerEq.filter((e) => e.rating > 0);
      const avgRating = ratedEq.length > 0
        ? Math.round((ratedEq.reduce((acc, curr) => acc + curr.rating, 0) / ratedEq.length) * 10) / 10
        : 0;

      // Group earnings by month for Chart.js/Recharts
      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      const monthlyData = months.map((m) => ({ name: m, earnings: 0, jobs: 0 }));

      ownerBookings.forEach((b) => {
        const monthIdx = new Date(b.startDate).getMonth();
        if (b.bookingStatus === 'completed') {
          monthlyData[monthIdx].earnings += b.totalAmount;
          monthlyData[monthIdx].jobs += 1;
        }
      });

      const currentMonth = new Date().getMonth();
      const filteredMonthlyData = monthlyData.slice(0, currentMonth + 1);

      setStats({
        totalEquipment,
        activeEquipment,
        pendingBookings,
        confirmedBookings,
        completedJobs,
        totalEarnings,
        avgRating,
        monthlyData: filteredMonthlyData
      });
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[70vh]">
        <Loader className="h-8 w-8 text-agri-600 animate-spin" />
      </div>
    );
  }

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      {/* Title */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-gradient-to-r from-earth-700 to-earth-850 p-8 rounded-[2.5rem] text-white shadow-xl">
        <div>
          <h1 className="text-3xl font-extrabold font-outfit">Welcome, Owner!</h1>
          <p className="text-earth-100 text-sm mt-1">Balaji Agro Rentals Dashboard</p>
        </div>
        <div className="flex space-x-3 mt-4 md:mt-0">
          <Link
            to="/owner/equipment/add"
            className="bg-white text-earth-800 font-extrabold px-6 py-3 rounded-2xl flex items-center space-x-2 shadow-md hover:bg-earth-50 transition"
          >
            <PlusSquare className="h-5 w-5 text-earth-700" />
            <span>Add Equipment</span>
          </Link>
        </div>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-3xl border border-gray-100 flex items-center space-x-4 shadow-sm">
          <div className="p-4 bg-earth-50 rounded-2xl text-earth-600">
            <Settings className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-gray-400 font-bold uppercase tracking-wider">Total Equipment</p>
            <p className="text-2xl font-extrabold text-gray-900 font-outfit">{stats.totalEquipment}</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-gray-100 flex items-center space-x-4 shadow-sm">
          <div className="p-4 bg-agri-50 rounded-2xl text-agri-600">
            <BadgeCent className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-gray-400 font-bold uppercase tracking-wider">Total Earnings</p>
            <p className="text-2xl font-extrabold text-gray-900 font-outfit">₹{stats.totalEarnings.toLocaleString()}</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-gray-100 flex items-center space-x-4 shadow-sm">
          <div className="p-4 bg-amber-50 rounded-2xl text-amber-600">
            <CalendarCheck className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-gray-400 font-bold uppercase tracking-wider">Pending Bookings</p>
            <p className="text-2xl font-extrabold text-gray-900 font-outfit">{stats.pendingBookings}</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-gray-100 flex items-center space-x-4 shadow-sm">
          <div className="p-4 bg-purple-55/10 rounded-2xl text-purple-600">
            <Award className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-gray-400 font-bold uppercase tracking-wider">Average Rating</p>
            <p className="text-2xl font-extrabold text-gray-900 font-outfit">{stats.avgRating} / 5</p>
          </div>
        </div>
      </div>

      {/* Charts panels */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm space-y-6">
          <h3 className="font-bold text-gray-900 flex items-center gap-1.5"><TrendingUp className="h-5 w-5 text-agri-600" /> Monthly Earnings (Completed Jobs)</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={stats.monthlyData}>
                <defs>
                  <linearGradient id="colorEarn" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#a38059" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#a38059" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip formatter={(value) => [`₹${value}`, 'Earnings']} />
                <Area type="monotone" dataKey="earnings" stroke="#a38059" strokeWidth={2} fillOpacity={1} fill="url(#colorEarn)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm space-y-6">
          <h3 className="font-bold text-gray-900 flex items-center gap-1.5"><CalendarCheck className="h-5 w-5 text-agri-600" /> Completed Jobs Trend</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.monthlyData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip formatter={(value) => [value, 'Completed Jobs']} />
                <Bar dataKey="jobs" fill="#4a8f5e" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OwnerDashboard;
