import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Loader, IndianRupee, Landmark, TrendingUp } from 'lucide-react';
import { ResponsiveContainer, AreaChart, CartesianGrid, XAxis, YAxis, Tooltip, Area } from 'recharts';

const OwnerEarnings = () => {
  const { user } = useAuth();
  
  const [earningsList, setEarningsList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ total: 0, count: 0, average: 0, chartData: [] });

  useEffect(() => {
    fetchEarnings();
  }, []);

  const fetchEarnings = async () => {
    setLoading(true);
    try {
      const res = await api.get('/payments');
      if (res.data.success) {
        // filter payments for bookings belonging to this owner
        const ownerPayments = res.data.data.filter((p) => {
          const booking = p.bookingId;
          return booking && (booking.ownerId === user.id || booking.ownerId?._id === user.id);
        });

        setEarningsList(ownerPayments);

        const total = ownerPayments.reduce((acc, curr) => acc + curr.amount, 0);
        const count = ownerPayments.length;
        const average = count > 0 ? Math.round(total / count) : 0;

        // Populate monthly data
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        const monthlyData = months.map((m) => ({ name: m, amount: 0 }));

        ownerPayments.forEach((p) => {
          const monthIdx = new Date(p.createdAt).getMonth();
          monthlyData[monthIdx].amount += p.amount;
        });

        const currentMonth = new Date().getMonth();
        const filteredMonthlyData = monthlyData.slice(0, currentMonth + 1);

        setStats({
          total,
          count,
          average,
          chartData: filteredMonthlyData
        });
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

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-extrabold text-agri-950 font-outfit">Earnings & Ledgers</h1>
        <p className="text-sm text-gray-500 mt-1">Track payouts, transactional histories, and revenue charts.</p>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-3xl border border-gray-100 flex items-center space-x-4 shadow-sm">
          <div className="p-4 bg-agri-50 rounded-2xl text-agri-600">
            <IndianRupee className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-gray-400 font-bold uppercase tracking-wider">Total Revenue</p>
            <p className="text-2xl font-extrabold text-gray-900 font-outfit">₹{stats.total.toLocaleString()}</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-gray-100 flex items-center space-x-4 shadow-sm">
          <div className="p-4 bg-earth-50 rounded-2xl text-earth-600">
            <Landmark className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-gray-400 font-bold uppercase tracking-wider">Average / Job</p>
            <p className="text-2xl font-extrabold text-gray-900 font-outfit">₹{stats.average.toLocaleString()}</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-gray-100 flex items-center space-x-4 shadow-sm">
          <div className="p-4 bg-blue-50 rounded-2xl text-blue-600">
            <TrendingUp className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-gray-400 font-bold uppercase tracking-wider">Total Transactions</p>
            <p className="text-2xl font-extrabold text-gray-900 font-outfit">{stats.count}</p>
          </div>
        </div>
      </div>

      {/* Recharts Area Chart */}
      <div className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm space-y-6">
        <h3 className="font-bold text-gray-900">Revenue Growth Curve</h3>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={stats.chartData}>
              <defs>
                <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#4a8f5e" stopOpacity={0.2}/>
                  <stop offset="95%" stopColor="#4a8f5e" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip formatter={(value) => [`₹${value}`, 'Earnings']} />
              <Area type="monotone" dataKey="amount" stroke="#4a8f5e" strokeWidth={2} fillOpacity={1} fill="url(#colorRevenue)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Ledgers list table */}
      <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-gray-100">
          <h3 className="font-bold text-gray-900">Transaction History Log</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-gray-50 text-gray-500 uppercase tracking-wider font-bold">
              <tr>
                <th className="px-6 py-4">Transaction ID</th>
                <th className="px-6 py-4">Date</th>
                <th className="px-6 py-4">Equipment</th>
                <th className="px-6 py-4">Client Farmer</th>
                <th className="px-6 py-4">Amount</th>
                <th className="px-6 py-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-gray-700">
              {earningsList.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-gray-400">
                    No transactions recorded.
                  </td>
                </tr>
              ) : (
                earningsList.map((tx) => (
                  <tr key={tx._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 font-mono font-bold text-gray-900">{tx.transactionId}</td>
                    <td className="px-6 py-4">{new Date(tx.createdAt).toLocaleDateString()}</td>
                    <td className="px-6 py-4 font-semibold">{tx.bookingId?.equipmentId?.name}</td>
                    <td className="px-6 py-4">{tx.bookingId?.farmerId?.name}</td>
                    <td className="px-6 py-4 font-extrabold text-agri-950 font-outfit">₹{tx.amount}</td>
                    <td className="px-6 py-4">
                      <span className="bg-green-100 text-green-800 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase">
                        {tx.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default OwnerEarnings;
