import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Loader, Calendar } from 'lucide-react';

const AdminBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAllBookings();
  }, []);

  const fetchAllBookings = async () => {
    setLoading(true);
    try {
      const res = await api.get('/bookings');
      if (res.data.success) {
        setBookings(res.data.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getStatusStyle = (status) => {
    const styles = {
      pending: 'bg-amber-100 text-amber-800 border-amber-200',
      confirmed: 'bg-green-100 text-green-800 border-green-200',
      rejected: 'bg-red-100 text-red-800 border-red-200',
      'in-progress': 'bg-blue-100 text-blue-800 border-blue-200',
      completed: 'bg-emerald-100 text-emerald-800 border-emerald-200',
      cancelled: 'bg-gray-100 text-gray-800 border-gray-200'
    };

    return `text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase border ${styles[status]}`;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[70vh]">
        <Loader className="h-8 w-8 text-agri-600 animate-spin" />
      </div>
    );
  }

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-extrabold text-agri-950 font-outfit">Platform Bookings Control</h1>
        <p className="text-sm text-gray-500 mt-1">Review active contracts, status updates, and operator details.</p>
      </div>

      <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-gray-50 text-gray-500 uppercase tracking-wider font-bold">
              <tr>
                <th className="px-6 py-4">Client Farmer</th>
                <th className="px-6 py-4">Equipment</th>
                <th className="px-6 py-4">Date & Time</th>
                <th className="px-6 py-4">Operator Driver</th>
                <th className="px-6 py-4">Total Amount</th>
                <th className="px-6 py-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-gray-700">
              {bookings.map((b) => (
                <tr key={b._id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 font-bold text-gray-950">{b.farmerId?.name || 'Unknown'}</td>
                  <td className="px-6 py-4 font-semibold">{b.equipmentId?.name}</td>
                  <td className="px-6 py-4">
                    {new Date(b.startDate).toLocaleDateString()} • {b.startTime} - {b.endTime}
                  </td>
                  <td className="px-6 py-4">{b.driverId?.name || 'Self-operated / Idle'}</td>
                  <td className="px-6 py-4 font-extrabold text-agri-950 font-outfit">₹{b.totalAmount}</td>
                  <td className="px-6 py-4">
                    <span className={getStatusStyle(b.bookingStatus)}>{b.bookingStatus}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminBookings;
