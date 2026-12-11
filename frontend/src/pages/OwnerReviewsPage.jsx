import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import ReviewCard from '../components/ReviewCard';
import RatingBreakdown from '../components/RatingBreakdown';
import {
  Star, MessageSquare, Loader, Filter, SortAsc,
  TrendingUp, ThumbsUp, ThumbsDown, Award
} from 'lucide-react';

const OwnerReviewsPage = () => {
  const { user } = useAuth();

  const [reviews,       setReviews]       = useState([]);
  const [loading,       setLoading]       = useState(true);
  const [sortBy,        setSortBy]        = useState('newest');
  const [starFilter,    setStarFilter]    = useState(0);

  useEffect(() => {
    fetchReviews();
  }, [sortBy, starFilter]);

  const fetchReviews = async () => {
    setLoading(true);
    try {
      const params = { sort: sortBy };
      if (starFilter) params.star = starFilter;
      // GET /api/reviews — backend scopes to owner's equipment automatically
      const res = await api.get('/reviews', { params });
      if (res.data.success) {
        setReviews(res.data.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // ── Computed stats ────────────────────────────────────────────────────────
  const total     = reviews.length;
  const avg       = total > 0
    ? (reviews.reduce((s, r) => s + r.rating, 0) / total).toFixed(1)
    : '0.0';
  const positive  = reviews.filter(r => r.rating >= 4).length;
  const negative  = reviews.filter(r => r.rating <= 2).length;
  const withReply = reviews.filter(r => r.ownerReply?.text).length;

  // Build ratingStats object for RatingBreakdown
  const ratingStats = {
    totalReviews: total,
    star5: reviews.filter(r => Math.round(r.rating) === 5).length,
    star4: reviews.filter(r => Math.round(r.rating) === 4).length,
    star3: reviews.filter(r => Math.round(r.rating) === 3).length,
    star2: reviews.filter(r => Math.round(r.rating) === 2).length,
    star1: reviews.filter(r => Math.round(r.rating) === 1).length,
  };

  const handleDelete = (reviewId) => {
    setReviews(prev => prev.filter(r => r._id !== reviewId));
  };

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-8">

      {/* Page header */}
      <div>
        <h1 className="text-3xl font-extrabold text-agri-950 font-outfit">Customer Reviews</h1>
        <p className="text-sm text-gray-500 mt-1">
          Feedback from farmers who have used your equipment
        </p>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white border border-gray-100 rounded-3xl p-5 shadow-sm text-center">
          <div className="bg-amber-50 h-10 w-10 rounded-2xl flex items-center justify-center mx-auto mb-3">
            <Star className="h-5 w-5 fill-amber-400 text-amber-400" />
          </div>
          <p className="text-2xl font-extrabold text-agri-950 font-outfit">{avg}</p>
          <p className="text-xs text-gray-500 mt-0.5">Average Rating</p>
        </div>

        <div className="bg-white border border-gray-100 rounded-3xl p-5 shadow-sm text-center">
          <div className="bg-agri-50 h-10 w-10 rounded-2xl flex items-center justify-center mx-auto mb-3">
            <MessageSquare className="h-5 w-5 text-agri-600" />
          </div>
          <p className="text-2xl font-extrabold text-agri-950 font-outfit">{total}</p>
          <p className="text-xs text-gray-500 mt-0.5">Total Reviews</p>
        </div>

        <div className="bg-white border border-gray-100 rounded-3xl p-5 shadow-sm text-center">
          <div className="bg-green-50 h-10 w-10 rounded-2xl flex items-center justify-center mx-auto mb-3">
            <ThumbsUp className="h-5 w-5 text-green-600" />
          </div>
          <p className="text-2xl font-extrabold text-agri-950 font-outfit">{positive}</p>
          <p className="text-xs text-gray-500 mt-0.5">Positive (4–5★)</p>
        </div>

        <div className="bg-white border border-gray-100 rounded-3xl p-5 shadow-sm text-center">
          <div className="bg-red-50 h-10 w-10 rounded-2xl flex items-center justify-center mx-auto mb-3">
            <ThumbsDown className="h-5 w-5 text-red-500" />
          </div>
          <p className="text-2xl font-extrabold text-agri-950 font-outfit">{negative}</p>
          <p className="text-xs text-gray-500 mt-0.5">Negative (1–2★)</p>
        </div>
      </div>

      {/* Rating breakdown */}
      {total > 0 && (
        <RatingBreakdown
          rating={parseFloat(avg)}
          ratingStats={ratingStats}
          onFilter={setStarFilter}
          activeFilter={starFilter}
        />
      )}

      {/* Reviews section */}
      <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-sm overflow-hidden">

        {/* Toolbar */}
        <div className="p-6 border-b border-gray-100 flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-bold text-gray-900">
            All Reviews
            <span className="ml-2 text-xs font-normal text-gray-400">({total})</span>
          </h2>

          <div className="flex flex-wrap items-center gap-2">
            {/* Sort */}
            <div className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-xl px-3 py-2">
              <SortAsc className="h-4 w-4 text-gray-400" />
              <select
                value={sortBy}
                onChange={e => setSortBy(e.target.value)}
                className="text-xs font-semibold text-gray-700 bg-transparent focus:outline-none cursor-pointer"
              >
                <option value="newest">Most Recent</option>
                <option value="highest">Highest Rated</option>
                <option value="lowest">Lowest Rated</option>
                <option value="helpful">Most Helpful</option>
              </select>
            </div>

            {/* Star filter buttons */}
            <div className="flex items-center gap-1">
              {[5, 4, 3, 2, 1].map(s => (
                <button
                  key={s}
                  onClick={() => setStarFilter(starFilter === s ? 0 : s)}
                  className={`flex items-center gap-0.5 text-xs font-bold px-2.5 py-1.5 rounded-xl border transition ${
                    starFilter === s
                      ? 'bg-amber-50 border-amber-300 text-amber-700'
                      : 'bg-white border-gray-200 text-gray-600 hover:border-amber-200'
                  }`}
                >
                  {s}<Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* List */}
        <div className="p-6">
          {loading ? (
            <div className="flex justify-center py-12">
              <Loader className="h-7 w-7 text-agri-600 animate-spin" />
            </div>
          ) : reviews.length === 0 ? (
            <div className="text-center py-16">
              <Star className="h-12 w-12 text-gray-200 mx-auto mb-4" />
              <p className="font-bold text-gray-500">No reviews yet</p>
              <p className="text-xs text-gray-400 mt-1">
                {starFilter > 0
                  ? `No ${starFilter}-star reviews found.`
                  : 'Reviews will appear here after farmers complete bookings.'}
              </p>
              {starFilter > 0 && (
                <button
                  onClick={() => setStarFilter(0)}
                  className="mt-3 text-agri-600 font-bold text-xs hover:underline"
                >
                  Clear filter
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {reviews.map(r => (
                <ReviewCard
                  key={r._id}
                  review={r}
                  currentUser={user}
                  isOwner={true}
                  onDelete={handleDelete}
                  onEdit={null}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Tip for owner */}
      {total > 0 && withReply < total && (
        <div className="bg-agri-50 border border-agri-100 rounded-3xl p-5 flex items-start gap-3">
          <Award className="h-5 w-5 text-agri-600 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-bold text-agri-800">Respond to your customers</p>
            <p className="text-xs text-agri-700 mt-0.5">
              You have {total - withReply} unanswered review{total - withReply > 1 ? 's' : ''}.
              Responding to reviews builds trust and improves your booking rate.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default OwnerReviewsPage;
