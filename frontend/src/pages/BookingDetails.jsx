import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import BookingTimeline from '../components/BookingTimeline';
import WriteReviewForm from '../components/WriteReviewForm';
import { Loader, Phone, Mail, Award } from 'lucide-react';

const BookingDetails = () => {
  const { id } = useParams();
  const { user } = useAuth();

  const [booking,     setBooking]     = useState(null);
  const [loading,     setLoading]     = useState(true);
  const [hasReviewed, setHasReviewed] = useState(false);

  useEffect(() => { fetchBookingDetail(); }, [id]);

  const fetchBookingDetail = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/bookings/${id}`);
      if (res.data.success) {
        setBooking(res.data.data);

        // Check if already reviewed
        const revRes = await api.get(`/reviews/equipment/${res.data.data.equipmentId?._id}`);
        if (revRes.data.success) {
          const reviewed = revRes.data.data.some(
            r => r.bookingId === id || r.bookingId?._id === id || r.bookingId?.toString() === id
          );
          setHasReviewed(reviewed);
        }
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

  if (!booking) {
    return (
      <div className="text-center p-12 bg-white rounded-3xl border max-w-md mx-auto mt-12">
        <p className="text-sm text-gray-500">Booking details could not be found.</p>
        <Link to="/bookings" className="text-agri-600 font-bold text-xs mt-3 block">
          Return to bookings list
        </Link>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-8">
      <Link to="/bookings" className="text-xs font-bold text-gray-500 hover:text-agri-600">
        ← Back to My Bookings
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

        {/* ── Left column ──────────────────────────────────────────── */}
        <div className="lg:col-span-2 space-y-6">

          {/* Main booking info */}
          <div className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm space-y-6">
            <div>
              <span className="bg-agri-100 text-agri-800 text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider">
                Booking Details
              </span>
              <h2 className="text-2xl font-extrabold text-agri-950 font-outfit mt-3">
                {booking.equipmentId?.name}
              </h2>
              <p className="text-xs text-gray-400 mt-1">Booking ID: #{booking._id}</p>
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs text-gray-600">
              <div className="bg-gray-50 p-4 rounded-2xl">
                <p className="text-gray-400 font-bold uppercase tracking-wider mb-1">Rental Period</p>
                <p className="font-bold text-sm text-gray-800">
                  {new Date(booking.startDate).toLocaleDateString()}
                </p>
                <p className="mt-0.5">{booking.startTime} - {booking.endTime}</p>
              </div>
              <div className="bg-gray-50 p-4 rounded-2xl">
                <p className="text-gray-400 font-bold uppercase tracking-wider mb-1">Total Paid</p>
                <p className="font-bold text-base text-agri-600 font-outfit">₹{booking.totalAmount}</p>
                <p className="mt-0.5 capitalize text-gray-500">Payment: {booking.paymentStatus}</p>
              </div>
            </div>

            <div className="border-t border-gray-100 pt-6">
              <h4 className="font-bold text-gray-900 text-sm mb-3">Farm Information</h4>
              <div className="space-y-2 text-xs text-gray-600">
                <p>📍 <span className="font-semibold text-gray-700">Address:</span> {booking.farmAddress}</p>
                <p>🌾 <span className="font-semibold text-gray-700">Crop:</span> {booking.cropType}</p>
                <p>📐 <span className="font-semibold text-gray-700">Size:</span> {booking.landSize} acres</p>
              </div>
            </div>
          </div>

          {/* Contact details */}
          <div className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm space-y-6">
            <h3 className="font-bold text-gray-900">Contact Details</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Equipment Owner</h4>
                <p className="font-bold text-gray-800 text-sm">{booking.ownerId?.name}</p>
                <p className="text-xs text-gray-500 flex items-center gap-1.5">
                  <Phone className="h-3.5 w-3.5" /> {booking.ownerId?.phone}
                </p>
                <p className="text-xs text-gray-500 flex items-center gap-1.5">
                  <Mail className="h-3.5 w-3.5" /> {booking.ownerId?.email}
                </p>
              </div>

              {booking.driverId ? (
                <div className="space-y-2">
                  <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Operator / Driver</h4>
                  <p className="font-bold text-gray-800 text-sm">{booking.driverId?.name}</p>
                  <p className="text-xs text-gray-500 flex items-center gap-1.5">
                    <Phone className="h-3.5 w-3.5" /> {booking.driverId?.phone}
                  </p>
                  <p className="text-xs text-gray-500 flex items-center gap-1.5">
                    <Mail className="h-3.5 w-3.5" /> {booking.driverId?.email}
                  </p>
                </div>
              ) : (
                <div className="space-y-2">
                  <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Operator / Driver</h4>
                  <p className="text-xs text-gray-400 italic">No operator assigned yet.</p>
                </div>
              )}
            </div>
          </div>

          {/* Review section — only after booking is completed */}
          {booking.bookingStatus === 'completed' && (
            hasReviewed ? (
              <div className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm">
                <div className="text-center p-6 bg-agri-50 rounded-2xl border border-agri-100 text-agri-800 font-semibold text-sm flex items-center justify-center gap-2">
                  <Award className="h-5 w-5 text-agri-600" />
                  You have already reviewed this booking. Thank you!
                </div>
                <Link
                  to={`/equipment/${booking.equipmentId?._id}`}
                  className="block text-center mt-4 text-agri-600 font-bold text-xs hover:underline"
                >
                  View all reviews for {booking.equipmentId?.name} →
                </Link>
              </div>
            ) : (
              <WriteReviewForm
                bookingId={id}
                equipmentName={booking.equipmentId?.name}
                hasDriver={!!booking.driverId}
                onSuccess={() => setHasReviewed(true)}
              />
            )
          )}
        </div>

        {/* ── Right column — Timeline ───────────────────────────────── */}
        <div className="space-y-6">
          <div className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm sticky top-24">
            <h3 className="font-bold text-gray-900 mb-6">Service Timeline</h3>
            <BookingTimeline
              status={booking.bookingStatus}
              hasDriver={!!booking.driverId}
            />
          </div>
        </div>

      </div>
    </div>
  );
};

export default BookingDetails;
