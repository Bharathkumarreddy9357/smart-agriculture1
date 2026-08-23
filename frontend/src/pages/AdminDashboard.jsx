import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Loader, Users, Settings, CalendarCheck, IndianRupee, ShieldAlert } from 'lucide-react';
import { BarChart, Bar, ResponsiveContainer, CartesianGrid, XAxis, YAxis, Tooltip, Legend } from 'recharts';

const AdminDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAdminStats();
  }, []);

  const fetchAdminStats = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/dashboard');
      if (res.data.success) {
        setData(res.data.data);
      }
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

  const stats = data.stats;
  
  // Format chart data
  const categoryChartData = data.categoryStats.map((c) => ({
    name: c._id || 'General',
    count: c.count
  }));

  const bookingChartData = data.bookingStats.map((b) => ({
    name: b._id || 'Unknown',
    count: b.count
  }));

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-extrabold text-agri-950 font-outfit">Admin Control Panel</h1>
        <p className="text-sm text-gray-500 mt-1">Monitor platform users, equipment approvals, and payment revenue.</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-3xl border border-gray-100 flex items-center space-x-4 shadow-sm">
          <div className="p-4 bg-purple-50 rounded-2xl text-purple-600">
            <Users className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-gray-400 font-bold uppercase tracking-wider">Total Users</p>
            <p className="text-2xl font-extrabold text-gray-900 font-outfit">{stats.totalUsers}</p>
            <p className="text-[10px] text-gray-400 mt-0.5">
              Farmers: {stats.farmers} • Owners: {stats.owners}
            </p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-gray-100 flex items-center space-x-4 shadow-sm">
          <div className="p-4 bg-agri-50 rounded-2xl text-agri-600">
            <Settings className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-gray-400 font-bold uppercase tracking-wider">Total Equipment</p>
            <p className="text-2xl font-extrabold text-gray-900 font-outfit">{stats.totalEquipment}</p>
            <p className="text-[10px] text-amber-600 font-semibold mt-0.5">
              Pending: {stats.pendingEquipment} approvals
            </p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-gray-100 flex items-center space-x-4 shadow-sm">
          <div className="p-4 bg-blue-50 rounded-2xl text-blue-600">
            <CalendarCheck className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-gray-400 font-bold uppercase tracking-wider">Bookings Placed</p>
            <p className="text-2xl font-extrabold text-gray-900 font-outfit">{stats.totalBookings}</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-gray-100 flex items-center space-x-4 shadow-sm">
          <div className="p-4 bg-earth-50 rounded-2xl text-earth-600">
            <IndianRupee className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-gray-400 font-bold uppercase tracking-wider">Platform Revenue</p>
            <p className="text-2xl font-extrabold text-gray-900 font-outfit">₹{stats.revenue.toLocaleString()}</p>
          </div>
        </div>
      </div>

      {/* Charts section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm space-y-6">
          <h3 className="font-bold text-gray-900">Equipment Listings by Category</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryChartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="count" fill="#4a8f5e" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm space-y-6">
          <h3 className="font-bold text-gray-900">Bookings Count by Status</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={bookingChartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="count" fill="#a38059" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
