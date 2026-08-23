import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Link } from 'react-router-dom';
import { Calendar, Loader, ChevronRight } from 'lucide-react';

const FarmerBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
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

  const getStatusBadge = (status) => {
    const styles = {
      pending: 'bg-amber-100 text-amber-800 border-amber-200',
      confirmed: 'bg-green-100 text-green-800 border-green-200',
      rejected: 'bg-red-100 text-red-800 border-red-200',
      'in-progress': 'bg-blue-100 text-blue-800 border-blue-200',
      completed: 'bg-emerald-100 text-emerald-800 border-emerald-200',
      cancelled: 'bg-gray-100 text-gray-800 border-gray-200'
    };

    return (
      <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider border ${styles[status] || 'bg-gray-150'}`}>
        {status}
      </span>
    );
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
        <h1 className="text-3xl font-extrabold text-agri-950 font-outfit">My Bookings</h1>
        <p className="text-sm text-gray-500 mt-1">Track rental schedules, driver assignment details, and status updates.</p>
      </div>

      {bookings.length === 0 ? (
        <div className="bg-white p-16 rounded-[2.5rem] border border-gray-100 text-center shadow-sm flex flex-col items-center">
          <Calendar className="h-10 w-10 text-gray-300 mb-4" />
          <h3 className="font-bold text-gray-900">No bookings placed yet</h3>
          <p className="text-xs text-gray-400 mt-1 max-w-sm">Explore our list of agricultural machinery and book your first tractor.</p>
          <Link
            to="/equipment"
            className="mt-6 bg-agri-600 hover:bg-agri-700 text-white font-extrabold text-xs px-4 py-2.5 rounded-xl shadow-md transition"
          >
            Find Equipment
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((booking) => (
            <div
              key={booking._id}
              className="bg-white rounded-3xl border border-gray-100 p-6 shadow-sm hover:shadow-md transition duration-150 flex flex-col sm:flex-row justify-between items-start sm:items-center"
            >
              <div className="space-y-2">
                <div className="flex items-center space-x-2.5">
                  <h3 className="font-bold text-gray-900 text-base">{booking.equipmentId?.name}</h3>
                  {getStatusBadge(booking.bookingStatus)}
                </div>
                <p className="text-xs text-gray-500">
                  Rental: {new Date(booking.startDate).toLocaleDateString()} • {booking.startTime} - {booking.endTime}
                </p>
                <div className="text-xs text-gray-400">
                  <span>Farm: {booking.farmAddress}</span> • <span>Crop: {booking.cropType}</span>
                </div>
              </div>

              <div className="mt-4 sm:mt-0 flex items-center space-x-6 self-stretch justify-between sm:justify-end shrink-0">
                <div className="text-left sm:text-right">
                  <p className="text-xs text-gray-400">Total Paid</p>
                  <p className="text-base font-extrabold text-agri-950 font-outfit">₹{booking.totalAmount}</p>
                </div>
                <Link
                  to={`/bookings/${booking._id}`}
                  className="bg-agri-50 hover:bg-agri-600 hover:text-white text-agri-700 font-bold px-4 py-2 rounded-xl text-xs transition flex items-center space-x-1"
                >
                  <span>Track</span>
                  <ChevronRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default FarmerBookings;
