import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Loader, Calendar, ChevronRight } from 'lucide-react';

const OwnerBookings = () => {
  const { user } = useAuth();
  
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchOwnerBookings();
  }, []);

  const fetchOwnerBookings = async () => {
    setLoading(true);
    try {
      const res = await api.get('/bookings');
      if (res.data.success) {
        // Filter in frontend for owned equipment bookings
        const owned = res.data.data.filter((b) => b.ownerId?._id === user.id || b.ownerId === user.id);
        setBookings(owned);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (id, status) => {
    try {
      const res = await api.patch(`/bookings/${id}/status`, { status });
      if (res.data.success) {
        setMessage(`Booking has been successfully ${status}`);
        setBookings((prev) =>
          prev.map((b) => (b._id === id ? { ...b, bookingStatus: status } : b))
        );
      }
    } catch (err) {
      console.error(err);
      setMessage(err.response?.data?.message || 'Failed to update status');
    }
  };

  const getStatusStyle = (status) => {
    const styles = {
      pending: 'bg-amber-50 text-amber-800 border-amber-100',
      confirmed: 'bg-green-50 text-green-800 border-green-100',
      rejected: 'bg-red-50 text-red-800 border-red-100',
      'in-progress': 'bg-blue-50 text-blue-800 border-blue-100',
      completed: 'bg-emerald-50 text-emerald-800 border-emerald-100',
      cancelled: 'bg-gray-50 text-gray-800 border-gray-100'
    };

    return `text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider border ${styles[status]}`;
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
        <h1 className="text-3xl font-extrabold text-agri-950 font-outfit">Manage Fleet Bookings</h1>
        <p className="text-sm text-gray-500 mt-1">Accept or reject rental requests and assign drivers to jobs.</p>
      </div>

      {message && (
        <div className="bg-green-50 border border-green-100 text-green-700 p-4 rounded-2xl text-sm">
          {message}
        </div>
      )}

      {bookings.length === 0 ? (
        <div className="bg-white p-16 rounded-[2.5rem] border border-gray-100 text-center shadow-sm flex flex-col items-center">
          <Calendar className="h-10 w-10 text-gray-300 mb-4" />
          <h3 className="font-bold text-gray-900">No requests received yet</h3>
          <p className="text-xs text-gray-400 mt-1">When farmers book your equipment, they will appear here for confirmation.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((b) => (
            <div
              key={b._id}
              className="bg-white rounded-3xl border border-gray-100 p-6 shadow-sm hover:shadow-md transition flex flex-col sm:flex-row justify-between items-start sm:items-center"
            >
              <div className="space-y-2">
                <div className="flex items-center space-x-2.5">
                  <h3 className="font-bold text-gray-950 text-base">{b.equipmentId?.name}</h3>
                  <span className={getStatusStyle(b.bookingStatus)}>{b.bookingStatus}</span>
                </div>
                <p className="text-xs text-gray-500">
                  Client Farmer: {b.farmerId?.name} ({b.farmerId?.phone})
                </p>
                <p className="text-xs text-gray-400">
                  Period: {new Date(b.startDate).toLocaleDateString()} • {b.startTime} - {b.endTime}
                </p>
                <p className="text-[11px] text-gray-400">📍 {b.farmAddress}</p>
              </div>

              <div className="mt-4 sm:mt-0 flex flex-row sm:flex-col items-start sm:items-end justify-between self-stretch shrink-0 space-y-0 sm:space-y-4">
                <div className="text-left sm:text-right">
                  <p className="text-xs text-gray-400">Total Earnings</p>
                  <p className="font-extrabold text-sm text-agri-950 font-outfit">₹{b.totalAmount}</p>
                </div>

                <div className="flex items-center space-x-2">
                  {b.bookingStatus === 'pending' && (
                    <>
                      <button
                        onClick={() => handleUpdateStatus(b._id, 'confirmed')}
                        className="bg-agri-600 hover:bg-agri-700 text-white font-extrabold text-[10px] px-3.5 py-2 rounded-xl transition"
                      >
                        Accept
                      </button>
                      <button
                        onClick={() => handleUpdateStatus(b._id, 'rejected')}
                        className="bg-red-50 hover:bg-red-100 text-red-600 font-extrabold text-[10px] px-3.5 py-2 rounded-xl border border-red-100 transition"
                      >
                        Reject
                      </button>
                    </>
                  )}
                  <Link
                    to={`/owner/bookings/${b._id}`}
                    className="p-2 text-gray-400 hover:text-agri-600 hover:bg-agri-50 rounded-xl transition"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default OwnerBookings;
