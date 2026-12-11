import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import StarRating from '../components/StarRating';
import ReviewSummary from '../components/ReviewSummary';
import {
  Star,
  MessageSquare,
  ThumbsUp,
  Filter,
  Loader,
  Award,
  TrendingUp,
  Users,
  CheckCircle2,
  AlertCircle,
  ChevronRight
} from 'lucide-react';

const FeedbackRatingsPage = () => {
  const { user } = useAuth();
  const [reviews, setReviews] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterRating, setFilterRating] = useState(0); // 0 = all
  const [sortBy, setSortBy] = useState('newest'); // newest | highest | lowest | helpful
  const [helpfulLoading, setHelpfulLoading] = useState(null);
  const [activeTab, setActiveTab] = useState('all'); // all | mine | pending

  // For submitting new review
  const [pendingBookings, setPendingBookings] = useState([]);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [rating, setRating] = useState(5);
  const [ratingOwner, setRatingOwner] = useState(5);
  const [ratingDriver, setRatingDriver] = useState(5);
  const [reviewText, setReviewText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState('');
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      // Fetch all reviews the user has access to
      const revRes = await api.get('/reviews');
      if (revRes.data.success) {
        setReviews(revRes.data.data);
      }

      // Fetch bookings to find completed ones without review
      const bookRes = await api.get('/bookings');
      if (bookRes.data.success) {
        const allBookings = bookRes.data.data;
        setBookings(allBookings);

        // Find completed bookings that don't have a review yet
        const completedUnreviewed = allBookings.filter(
          (b) => b.bookingStatus === 'completed'
        );
        setPendingBookings(completedUnreviewed);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!selectedBooking) return;
    setSubmitting(true);
    setSubmitError('');
    setSubmitSuccess('');

    try {
      const payload = {
        bookingId: selectedBooking._id,
        rating: parseFloat(rating),
        ratingOwner: parseFloat(ratingOwner),
        reviewText,
      };
      if (selectedBooking.driverId) {
        payload.ratingDriver = parseFloat(ratingDriver);
      }

      const res = await api.post('/reviews', payload);
      if (res.data.success) {
        setSubmitSuccess('✅ Your feedback was submitted successfully! Thank you.');
        setSelectedBooking(null);
        setRating(5);
        setRatingOwner(5);
        setRatingDriver(5);
        setReviewText('');
        fetchData(); // refresh
      }
    } catch (err) {
      setSubmitError(err.response?.data?.message || 'Failed to submit feedback. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleHelpful = async (reviewId) => {
    if (!user) return;
    setHelpfulLoading(reviewId);
    try {
      const res = await api.patch(`/reviews/${reviewId}/helpful`);
      if (res.data.success) {
        setReviews((prev) =>
          prev.map((r) =>
            r._id === reviewId
              ? {
                  ...r,
                  helpfulVotes: res.data.voted
                    ? [...(r.helpfulVotes || []), user.id]
                    : (r.helpfulVotes || []).filter((v) => v !== user.id),
                }
              : r
          )
        );
      }
    } catch (err) {
      console.error(err);
    } finally {
      setHelpfulLoading(null);
    }
  };

  // Filter & Sort
  const getFilteredReviews = () => {
    let list = [...reviews];

    // Tab filter
    if (activeTab === 'mine') {
      list = list.filter((r) => r.farmerId?._id === user?.id || r.farmerId === user?.id);
    }

    // Star filter
    if (filterRating > 0) {
      list = list.filter((r) => Math.round(r.rating) === filterRating);
    }

    // Sort
    if (sortBy === 'newest') list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    else if (sortBy === 'oldest') list.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
    else if (sortBy === 'highest') list.sort((a, b) => b.rating - a.rating);
    else if (sortBy === 'lowest') list.sort((a, b) => a.rating - b.rating);
    else if (sortBy === 'helpful') list.sort((a, b) => (b.helpfulVotes?.length || 0) - (a.helpfulVotes?.length || 0));

    return list;
  };

  const filteredReviews = getFilteredReviews();
  const myReviews = reviews.filter((r) => r.farmerId?._id === user?.id || r.farmerId === user?.id);
  const avgRating = reviews.length > 0
    ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1)
    : '0.0';

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[70vh]">
        <Loader className="h-8 w-8 text-agri-600 animate-spin" />
      </div>
    );
  }

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-8">

      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-extrabold text-agri-950 font-outfit">Feedback & Ratings</h1>
        <p className="text-sm text-gray-500 mt-1">Share your experience and read reviews from other farmers</p>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white border border-gray-100 rounded-3xl p-5 shadow-sm text-center">
          <div className="bg-amber-50 h-10 w-10 rounded-2xl flex items-center justify-center mx-auto mb-3">
            <Star className="h-5 w-5 fill-amber-400 text-amber-400" />
          </div>
          <p className="text-2xl font-extrabold text-agri-950 font-outfit">{avgRating}</p>
          <p className="text-xs text-gray-500 mt-0.5">Platform Avg Rating</p>
        </div>
        <div className="bg-white border border-gray-100 rounded-3xl p-5 shadow-sm text-center">
          <div className="bg-agri-50 h-10 w-10 rounded-2xl flex items-center justify-center mx-auto mb-3">
            <MessageSquare className="h-5 w-5 text-agri-600" />
          </div>
          <p className="text-2xl font-extrabold text-agri-950 font-outfit">{reviews.length}</p>
          <p className="text-xs text-gray-500 mt-0.5">Total Reviews</p>
        </div>
        <div className="bg-white border border-gray-100 rounded-3xl p-5 shadow-sm text-center">
          <div className="bg-blue-50 h-10 w-10 rounded-2xl flex items-center justify-center mx-auto mb-3">
            <Award className="h-5 w-5 text-blue-600" />
          </div>
          <p className="text-2xl font-extrabold text-agri-950 font-outfit">{myReviews.length}</p>
          <p className="text-xs text-gray-500 mt-0.5">My Reviews</p>
        </div>
        <div className="bg-white border border-gray-100 rounded-3xl p-5 shadow-sm text-center">
          <div className="bg-green-50 h-10 w-10 rounded-2xl flex items-center justify-center mx-auto mb-3">
            <TrendingUp className="h-5 w-5 text-green-600" />
          </div>
          <p className="text-2xl font-extrabold text-agri-950 font-outfit">{pendingBookings.length}</p>
          <p className="text-xs text-gray-500 mt-0.5">Pending Reviews</p>
        </div>
      </div>

      {/* Submit New Feedback Section */}
      {user?.role === 'farmer' && (
        <div className="bg-white border border-gray-100 rounded-[2.5rem] shadow-sm overflow-hidden">
          <div className="p-6 border-b border-gray-100 flex items-center gap-3">
            <div className="bg-agri-100 h-10 w-10 rounded-2xl flex items-center justify-center">
              <MessageSquare className="h-5 w-5 text-agri-600" />
            </div>
            <div>
              <h2 className="font-bold text-gray-900">Submit Your Feedback</h2>
              <p className="text-xs text-gray-500">Rate equipment from your completed bookings</p>
            </div>
          </div>

          <div className="p-6 space-y-4">
            {submitSuccess && (
              <div className="bg-green-50 border border-green-100 text-green-700 p-4 rounded-2xl flex items-center gap-2 text-sm">
                <CheckCircle2 className="h-5 w-5 shrink-0" />
                <span>{submitSuccess}</span>
              </div>
            )}

            {submitError && (
              <div className="bg-red-50 border border-red-100 text-red-700 p-4 rounded-2xl flex items-center gap-2 text-sm">
                <AlertCircle className="h-5 w-5 shrink-0" />
                <span>{submitError}</span>
              </div>
            )}

            {pendingBookings.length === 0 ? (
              <div className="text-center py-8 text-gray-400">
                <CheckCircle2 className="h-10 w-10 mx-auto mb-3 text-agri-300" />
                <p className="text-sm font-semibold text-gray-600">All bookings reviewed!</p>
                <p className="text-xs mt-1">You have no pending feedback to submit.</p>
                <Link to="/bookings" className="text-agri-600 font-bold text-xs mt-3 inline-block hover:underline">
                  View My Bookings →
                </Link>
              </div>
            ) : (
              <>
                {/* Booking Selector */}
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                    Select Completed Booking
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {pendingBookings.map((b) => (
                      <button
                        key={b._id}
                        type="button"
                        onClick={() => {
                          setSelectedBooking(b);
                          setSubmitSuccess('');
                          setSubmitError('');
                        }}
                        className={`text-left p-4 rounded-2xl border transition duration-150 ${
                          selectedBooking?._id === b._id
                            ? 'border-agri-500 bg-agri-50 shadow-md'
                            : 'border-gray-200 hover:border-agri-300 hover:bg-gray-50'
                        }`}
                      >
                        <p className="font-bold text-sm text-gray-800 truncate">{b.equipmentId?.name}</p>
                        <p className="text-xs text-gray-500 mt-0.5">
                          {new Date(b.startDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                        </p>
                        <p className="text-xs text-agri-600 font-semibold mt-1">₹{b.totalAmount}</p>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Feedback Form */}
                {selectedBooking && (
                  <form onSubmit={handleSubmitReview} className="space-y-5 pt-4 border-t border-gray-100">
                    <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">
                      Reviewing: <span className="text-agri-700">{selectedBooking.equipmentId?.name}</span>
                    </p>

                    {/* Star Ratings */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div className="bg-amber-50 border border-amber-100 rounded-2xl p-4">
                        <StarRating
                          label="Equipment Quality"
                          value={rating}
                          onChange={setRating}
                          size="md"
                        />
                        <p className="text-[10px] text-gray-400 mt-1">How was the equipment performance?</p>
                      </div>
                      <div className="bg-blue-50 border border-blue-100 rounded-2xl p-4">
                        <StarRating
                          label="Owner Service"
                          value={ratingOwner}
                          onChange={setRatingOwner}
                          size="md"
                        />
                        <p className="text-[10px] text-gray-400 mt-1">How was the owner's service?</p>
                      </div>
                      {selectedBooking.driverId && (
                        <div className="bg-purple-50 border border-purple-100 rounded-2xl p-4">
                          <StarRating
                            label="Driver Performance"
                            value={ratingDriver}
                            onChange={setRatingDriver}
                            size="md"
                          />
                          <p className="text-[10px] text-gray-400 mt-1">How was the operator's work?</p>
                        </div>
                      )}
                    </div>

                    {/* Text Feedback */}
                    <div>
                      <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                        Your Feedback <span className="text-red-400">*</span>
                      </label>
                      <textarea
                        required
                        value={reviewText}
                        onChange={(e) => setReviewText(e.target.value)}
                        rows={4}
                        minLength={10}
                        className="px-4 py-3 bg-gray-50 border border-gray-200 rounded-2xl w-full text-sm focus:outline-none focus:border-agri-500 focus:ring-1 focus:ring-agri-500 resize-none"
                        placeholder="Share your honest experience — equipment condition, punctuality, service quality, any issues faced..."
                      />
                      <div className="flex justify-between mt-1">
                        <p className="text-[10px] text-gray-400">Minimum 10 characters</p>
                        <p className="text-[10px] text-gray-400">{reviewText.length} chars</p>
                      </div>
                    </div>

                    <div className="flex gap-3">
                      <button
                        type="submit"
                        disabled={submitting || rating === 0 || reviewText.length < 10}
                        className="bg-agri-600 hover:bg-agri-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-extrabold text-sm px-8 py-3 rounded-2xl shadow-lg transition duration-150 flex items-center gap-2"
                      >
                        {submitting ? (
                          <>
                            <Loader className="h-4 w-4 animate-spin" />
                            Submitting...
                          </>
                        ) : (
                          <>
                            <Star className="h-4 w-4" />
                            Submit Feedback
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => setSelectedBooking(null)}
                        className="text-gray-500 hover:text-gray-700 font-semibold text-sm px-4 py-3 rounded-2xl border border-gray-200 hover:bg-gray-50 transition"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                )}
              </>
            )}
          </div>
        </div>
      )}

      {/* All Reviews Section */}
      <div className="bg-white border border-gray-100 rounded-[2.5rem] shadow-sm overflow-hidden">
        <div className="p-6 border-b border-gray-100">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="bg-amber-50 h-10 w-10 rounded-2xl flex items-center justify-center">
                <Star className="h-5 w-5 fill-amber-400 text-amber-400" />
              </div>
              <div>
                <h2 className="font-bold text-gray-900">Farmers Ratings</h2>
                <p className="text-xs text-gray-500">{filteredReviews.length} reviews</p>
              </div>
            </div>

            {/* Filters */}
            <div className="flex flex-wrap items-center gap-2">
              {/* Star filter */}
              <div className="flex items-center gap-1 bg-gray-50 border border-gray-200 rounded-xl px-2 py-1">
                <Filter className="h-3.5 w-3.5 text-gray-400" />
                <select
                  value={filterRating}
                  onChange={(e) => setFilterRating(Number(e.target.value))}
                  className="text-xs font-semibold text-gray-700 bg-transparent focus:outline-none cursor-pointer"
                >
                  <option value={0}>All Stars</option>
                  {[5, 4, 3, 2, 1].map((s) => (
                    <option key={s} value={s}>{s} Stars</option>
                  ))}
                </select>
              </div>

              {/* Sort */}
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="text-xs font-semibold text-gray-700 bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 focus:outline-none cursor-pointer"
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
                <option value="highest">Highest Rated</option>
                <option value="lowest">Lowest Rated</option>
                <option value="helpful">Most Helpful</option>
              </select>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex gap-2 mt-4">
            {['all', 'mine'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition duration-150 capitalize ${
                  activeTab === tab
                    ? 'bg-agri-600 text-white shadow-md'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {tab === 'all' ? `All Reviews (${reviews.length})` : `My Reviews (${myReviews.length})`}
              </button>
            ))}
          </div>
        </div>

        <div className="p-6 space-y-6">
          {/* Rating Summary */}
          <ReviewSummary reviews={activeTab === 'mine' ? myReviews : reviews} />

          {filteredReviews.length === 0 ? (
            <div className="text-center py-12 text-gray-400">
              <MessageSquare className="h-12 w-12 mx-auto mb-3 text-gray-200" />
              <p className="font-semibold text-gray-500">No reviews found</p>
              <p className="text-xs mt-1">
                {filterRating > 0 ? `No ${filterRating}-star reviews yet.` : 'Be the first to leave a review!'}
              </p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {filteredReviews.map((r) => {
                const hasVoted = user && (r.helpfulVotes || []).some(
                  (v) => v === user.id || v?._id === user.id || v?.toString() === user.id
                );
                const isMyReview = r.farmerId?._id === user?.id || r.farmerId === user?.id;

                return (
                  <div key={r._id} className="py-6 first:pt-0 last:pb-0 space-y-3">
                    {/* Reviewer info */}
                    <div className="flex justify-between items-start">
                      <div className="flex items-center gap-3">
                        <div className={`h-10 w-10 rounded-full flex items-center justify-center font-bold text-sm uppercase shrink-0 ${
                          isMyReview ? 'bg-agri-600 text-white' : 'bg-agri-100 text-agri-700'
                        }`}>
                          {r.farmerId?.name?.charAt(0) || 'F'}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h4 className="font-bold text-sm text-gray-800">{r.farmerId?.name || 'Farmer'}</h4>
                            {isMyReview && (
                              <span className="text-[9px] font-bold bg-agri-100 text-agri-700 px-2 py-0.5 rounded-full">YOU</span>
                            )}
                          </div>
                          <div className="flex items-center gap-2 mt-0.5">
                            <p className="text-[10px] text-gray-400">
                              {new Date(r.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                            </p>
                            {r.equipmentId?.name && (
                              <>
                                <span className="text-gray-200">•</span>
                                <p className="text-[10px] text-agri-600 font-semibold">{r.equipmentId.name}</p>
                              </>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Equipment star rating */}
                      <StarRating value={r.rating} readonly size="sm" />
                    </div>

                    {/* Review text */}
                    <p className="text-sm text-gray-600 leading-relaxed pl-13">{r.reviewText}</p>

                    {/* Sub-ratings */}
                    {(r.ratingOwner || r.ratingDriver) && (
                      <div className="flex flex-wrap gap-2 pl-13">
                        {r.ratingOwner && (
                          <div className="flex items-center gap-1.5 bg-blue-50 border border-blue-100 px-3 py-1.5 rounded-full">
                            <span className="text-[10px] font-bold text-blue-700">Owner</span>
                            <div className="flex gap-0.5">
                              {[1,2,3,4,5].map((s) => (
                                <Star key={s} className={`h-3 w-3 ${s <= r.ratingOwner ? 'fill-blue-400 text-blue-400' : 'fill-gray-200 text-gray-200'}`} />
                              ))}
                            </div>
                          </div>
                        )}
                        {r.ratingDriver && (
                          <div className="flex items-center gap-1.5 bg-purple-50 border border-purple-100 px-3 py-1.5 rounded-full">
                            <span className="text-[10px] font-bold text-purple-700">Driver</span>
                            <div className="flex gap-0.5">
                              {[1,2,3,4,5].map((s) => (
                                <Star key={s} className={`h-3 w-3 ${s <= r.ratingDriver ? 'fill-purple-400 text-purple-400' : 'fill-gray-200 text-gray-200'}`} />
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Helpful button */}
                    {user && !isMyReview && (
                      <div className="pl-13">
                        <button
                          onClick={() => handleHelpful(r._id)}
                          disabled={helpfulLoading === r._id}
                          className={`flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full border transition duration-150 ${
                            hasVoted
                              ? 'bg-agri-50 border-agri-200 text-agri-700'
                              : 'bg-white border-gray-200 text-gray-500 hover:border-agri-300 hover:text-agri-600'
                          }`}
                        >
                          <ThumbsUp className={`h-3.5 w-3.5 ${hasVoted ? 'fill-agri-500 text-agri-500' : ''}`} />
                          Helpful ({(r.helpfulVotes || []).length})
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default FeedbackRatingsPage;
