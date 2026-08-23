import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import BookingTimeline from '../components/BookingTimeline';
import { Star, Loader, Phone, Mail, Award, CheckCircle2, AlertCircle } from 'lucide-react';

const BookingDetails = () => {
  const { id } = useParams();
  const { user } = useAuth();
  
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [reviews, setReviews] = useState([]);
  const [hasReviewed, setHasReviewed] = useState(false);

  // Review Form States
  const [rating, setRating] = useState(5);
  const [ratingOwner, setRatingOwner] = useState(5);
  const [ratingDriver, setRatingDriver] = useState(5);
  const [reviewText, setReviewText] = useState('');
  
  const [reviewSuccess, setReviewSuccess] = useState('');
  const [reviewError, setReviewError] = useState('');
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);

  useEffect(() => {
    fetchBookingDetail();
  }, [id]);

  const fetchBookingDetail = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/bookings/${id}`);
      if (res.data.success) {
        setBooking(res.data.data);
        
        // Fetch reviews to check if already reviewed
        const revRes = await api.get(`/reviews/${res.data.data.equipmentId?._id}`);
        if (revRes.data.success) {
          const alreadyReviewed = revRes.data.data.some((r) => r.bookingId === id);
          setHasReviewed(alreadyReviewed);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    setIsSubmittingReview(true);
    setReviewError('');
    setReviewSuccess('');

    try {
      const res = await api.post('/reviews', {
        bookingId: id,
        rating: parseFloat(rating),
        ratingOwner: parseFloat(ratingOwner),
        ratingDriver: booking.driverId ? parseFloat(ratingDriver) : undefined,
        reviewText
      });

      if (res.data.success) {
        setReviewSuccess('Thank you! Your review was successfully submitted.');
        setHasReviewed(true);
      }
    } catch (err) {
      setReviewError(err.response?.data?.message || 'Failed to submit review.');
    } finally {
      setIsSubmittingReview(false);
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
        <Link to="/bookings" className="text-agri-600 font-bold text-xs mt-3 block">Return to bookings list</Link>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-8">
      {/* Back navigation */}
      <div>
        <Link to="/bookings" className="text-xs font-bold text-gray-500 hover:text-agri-600">
          ← Back to My Bookings
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left: Info card and Reviews form */}
        <div className="lg:col-span-2 space-y-6">
          {/* Main Info */}
          <div className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm space-y-6">
            <div>
              <span className="bg-agri-100 text-agri-800 text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider">
                Booking Details
              </span>
              <h2 className="text-2xl font-extrabold text-agri-950 font-outfit mt-3">{booking.equipmentId?.name}</h2>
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
                <p className="font-bold text-sm text-agri-600 font-outfit text-base">₹{booking.totalAmount}</p>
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

          {/* Contact Details Card */}
          <div className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm space-y-6">
            <h3 className="font-bold text-gray-900">Contact Details</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {/* Owner */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Equipment Owner</h4>
                <p className="font-bold text-gray-800 text-sm">{booking.ownerId?.name}</p>
                <p className="text-xs text-gray-500 flex items-center gap-1.5"><Phone className="h-3.5 w-3.5" /> {booking.ownerId?.phone}</p>
                <p className="text-xs text-gray-500 flex items-center gap-1.5"><Mail className="h-3.5 w-3.5" /> {booking.ownerId?.email}</p>
              </div>

              {/* Driver */}
              {booking.driverId ? (
                <div className="space-y-2">
                  <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Assigned Operator / Driver</h4>
                  <p className="font-bold text-gray-800 text-sm">{booking.driverId?.name}</p>
                  <p className="text-xs text-gray-500 flex items-center gap-1.5"><Phone className="h-3.5 w-3.5" /> {booking.driverId?.phone}</p>
                  <p className="text-xs text-gray-500 flex items-center gap-1.5"><Mail className="h-3.5 w-3.5" /> {booking.driverId?.email}</p>
                </div>
              ) : (
                <div className="space-y-2">
                  <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Operator / Driver</h4>
                  <p className="text-xs text-gray-400 italic">No operator assigned yet by owner.</p>
                </div>
              )}
            </div>
          </div>

          {/* Rating Review checkout form */}
          {booking.bookingStatus === 'completed' && (
            <div className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm space-y-6">
              <h3 className="font-bold text-gray-900">Rate & Review Service</h3>

              {reviewSuccess && (
                <div className="bg-green-50 border border-green-100 text-green-700 p-4 rounded-2xl flex items-center space-x-2 text-sm">
                  <CheckCircle2 className="h-5 w-5" />
                  <span>{reviewSuccess}</span>
                </div>
              )}

              {reviewError && (
                <div className="bg-red-50 border border-red-100 text-red-700 p-4 rounded-2xl flex items-center space-x-2 text-sm">
                  <AlertCircle className="h-5 w-5" />
                  <span>{reviewError}</span>
                </div>
              )}

              {hasReviewed ? (
                <div className="text-center p-6 bg-agri-50 rounded-2xl border border-agri-100 text-agri-800 font-semibold text-xs flex items-center justify-center gap-1.5">
                  <Award className="h-5 w-5 text-agri-600 animate-bounce" />
                  <span>You have already submitted a review for this booking. Thank you!</span>
                </div>
              ) : (
                <form onSubmit={handleReviewSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-gray-600 mb-1">Equipment Rating (1-5)</label>
                      <select
                        value={rating}
                        onChange={(e) => setRating(e.target.value)}
                        className="px-3 py-2 bg-gray-55 border border-gray-200 rounded-xl w-full text-xs"
                      >
                        {[5, 4, 3, 2, 1].map((n) => (
                          <option key={n} value={n}>{n} Stars</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-gray-600 mb-1">Owner Service Rating</label>
                      <select
                        value={ratingOwner}
                        onChange={(e) => setRatingOwner(e.target.value)}
                        className="px-3 py-2 bg-gray-55 border border-gray-200 rounded-xl w-full text-xs"
                      >
                        {[5, 4, 3, 2, 1].map((n) => (
                          <option key={n} value={n}>{n} Stars</option>
                        ))}
                      </select>
                    </div>

                    {booking.driverId && (
                      <div>
                        <label className="block text-xs font-semibold text-gray-600 mb-1">Driver Performance</label>
                        <select
                          value={ratingDriver}
                          onChange={(e) => setRatingDriver(e.target.value)}
                          className="px-3 py-2 bg-gray-55 border border-gray-200 rounded-xl w-full text-xs"
                        >
                          {[5, 4, 3, 2, 1].map((n) => (
                            <option key={n} value={n}>{n} Stars</option>
                          ))}
                        </select>
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1">Review Comments</label>
                    <textarea
                      required
                      value={reviewText}
                      onChange={(e) => setReviewText(e.target.value)}
                      rows={3}
                      className="px-4 py-2.5 bg-gray-55 border border-gray-200 rounded-xl w-full text-xs focus:outline-none focus:border-agri-500"
                      placeholder="Write feedback about mechanical performance, operator punctuality..."
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmittingReview}
                    className="bg-agri-600 hover:bg-agri-700 text-white font-extrabold text-xs px-6 py-3 rounded-xl shadow-md transition"
                  >
                    {isSubmittingReview ? 'Submitting...' : 'Submit Feedback'}
                  </button>
                </form>
              )}
            </div>
          )}
        </div>

        {/* Right: Live Timeline status tracking */}
        <div className="space-y-6">
          <div className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm space-y-6 sticky top-24">
            <h3 className="font-bold text-gray-900">Service Timeline</h3>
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
