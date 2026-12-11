import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  Star, MapPin, Fuel, ShieldAlert, Loader, ArrowRight,
  Filter, SortAsc, Image as ImageIcon, MessageSquare
} from 'lucide-react';
import RatingBreakdown from '../components/RatingBreakdown';
import ReviewCard      from '../components/ReviewCard';
import WriteReviewForm from '../components/WriteReviewForm';

// ─────────────────────────────────────────────────────────────────────────────
const EquipmentDetail = () => {
  const { id }                     = useParams();
  const { farmerProfile, user }    = useAuth();

  const [equipment,     setEquipment]     = useState(null);
  const [reviews,       setReviews]       = useState([]);
  const [loading,       setLoading]       = useState(true);
  const [reviewLoading, setReviewLoading] = useState(false);

  // Filtering & sorting
  const [sortBy,        setSortBy]        = useState('newest');
  const [starFilter,    setStarFilter]    = useState(0);
  const [photosOnly,    setPhotosOnly]    = useState(false);

  // Write / edit review
  const [showWriteForm, setShowWriteForm] = useState(false);
  const [editingReview, setEditingReview] = useState(null);

  // User's completed booking for this equipment (to unlock review form)
  const [myBooking,     setMyBooking]     = useState(null);
  const [hasReviewed,   setHasReviewed]   = useState(false);

  // ── Fetch data ────────────────────────────────────────────────────────────
  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (farmerProfile?.coordinates) {
        params.longitude = farmerProfile.coordinates[0];
        params.latitude  = farmerProfile.coordinates[1];
      }

      const [eqRes, reviewRes] = await Promise.all([
        api.get(`/equipment/${id}`, { params }),
        fetchReviews()
      ]);

      if (eqRes.data.success) setEquipment(eqRes.data.data);

      // Check if logged-in farmer has a completed booking for this equipment
      if (user?.role === 'farmer') {
        const bookRes = await api.get('/bookings');
        if (bookRes.data.success) {
          const completed = bookRes.data.data.find(
            b => b.equipmentId?._id === id && b.bookingStatus === 'completed'
          );
          setMyBooking(completed || null);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [id, farmerProfile, user]);

  const fetchReviews = async () => {
    setReviewLoading(true);
    try {
      const params = { sort: sortBy };
      if (starFilter)   params.star      = starFilter;
      if (photosOnly)   params.sort      = 'photos';

      const res = await api.get(`/reviews/equipment/${id}`, { params });
      if (res.data.success) {
        setReviews(res.data.data);

        // Check if user already reviewed
        if (user) {
          const mine = res.data.data.some(
            r => r.farmerId?._id === user.id || r.farmerId === user.id
          );
          setHasReviewed(mine);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setReviewLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, [fetchData]);
  useEffect(() => { if (!loading) fetchReviews(); }, [sortBy, starFilter, photosOnly]);

  // ── Handlers ──────────────────────────────────────────────────────────────
  const handleReviewSuccess = async () => {
    setShowWriteForm(false);
    setEditingReview(null);
    await fetchReviews();
    // Refresh equipment rating stats
    const eqRes = await api.get(`/equipment/${id}`);
    if (eqRes.data.success) setEquipment(eqRes.data.data);
    setHasReviewed(true);
  };

  const handleDelete = async (reviewId) => {
    setReviews(prev => prev.filter(r => r._id !== reviewId));
    setHasReviewed(false);
    // Refresh equipment stats
    const eqRes = await api.get(`/equipment/${id}`);
    if (eqRes.data.success) setEquipment(eqRes.data.data);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[70vh]">
        <Loader className="h-8 w-8 text-agri-600 animate-spin" />
      </div>
    );
  }

  if (!equipment) {
    return (
      <div className="p-8 text-center bg-white border border-gray-100 rounded-[2.5rem] max-w-lg mx-auto mt-12 shadow-sm">
        <ShieldAlert className="h-10 w-10 text-red-500 mx-auto mb-4" />
        <h3 className="font-bold text-gray-900">Equipment not found</h3>
        <Link to="/equipment" className="text-agri-600 text-xs font-bold inline-block mt-4">← Back to listings</Link>
      </div>
    );
  }

  const isEquipmentOwner = user && equipment.ownerId === user.id;
  const canReview = user?.role === 'farmer' && myBooking && !hasReviewed && !isEquipmentOwner;

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8">
      {/* Back */}
      <Link to="/equipment" className="text-xs font-bold text-gray-500 hover:text-agri-600">
        ← Back to Search
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* ── Left ───────────────────────────────────────────────────────── */}
        <div className="lg:col-span-2 space-y-6">

          {/* Main Photo & Info */}
          <div className="bg-white rounded-[2.5rem] border border-gray-100 overflow-hidden shadow-sm">
            <div className="relative h-96 bg-gray-50">
              <img
                src={equipment.images?.[0] || 'https://images.unsplash.com/photo-1592919505780-303950717480?auto=format&fit=crop&w=800&q=80'}
                alt={equipment.name}
                className="w-full h-full object-cover"
              />
              {/* Rating badge on image */}
              {equipment.rating > 0 && (
                <div className="absolute top-4 left-4 flex items-center gap-1.5 bg-white/95 backdrop-blur-sm shadow-md px-3 py-1.5 rounded-full border border-amber-100">
                  <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                  <span className="font-extrabold text-sm text-amber-800">{equipment.rating}</span>
                  <span className="text-xs text-gray-400">({equipment.ratingStats?.totalReviews || 0})</span>
                </div>
              )}
            </div>

            <div className="p-8 space-y-4">
              <div className="flex justify-between items-start gap-4">
                <div>
                  <span className="bg-agri-100 text-agri-800 text-xs font-bold px-3 py-1 rounded-full">{equipment.category}</span>
                  <h1 className="text-3xl font-extrabold text-agri-950 font-outfit mt-2">{equipment.name}</h1>
                  <p className="text-xs text-gray-400 mt-1">{equipment.brand} • {equipment.model} ({equipment.year})</p>
                </div>
              </div>

              <div className="flex items-center text-sm text-gray-600 bg-gray-50 p-4 rounded-2xl">
                <MapPin className="h-5 w-5 text-agri-500 mr-2 shrink-0" />
                <span>{equipment.location}</span>
                {equipment.distance != null && (
                  <span className="ml-auto bg-agri-600 text-white font-bold text-xs px-2.5 py-1 rounded-full">
                    {equipment.distance} km away
                  </span>
                )}
              </div>

              <div>
                <h3 className="font-bold text-gray-900 mb-2">Description</h3>
                <p className="text-sm text-gray-600 leading-relaxed">{equipment.description || 'No description provided.'}</p>
              </div>
            </div>
          </div>

          {/* Specifications */}
          <div className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm space-y-6">
            <h3 className="font-bold text-gray-900">Technical Specifications</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {[
                { label: 'Fuel Type',   value: equipment.fuelType    || 'Diesel',    icon: <Fuel className="h-4 w-4 text-agri-500" /> },
                { label: 'Condition',   value: equipment.condition   || 'Excellent'  },
                { label: 'Land Limit',  value: `${equipment.minimumLandSize}–${equipment.maximumLandSize} acres` },
              ].map(spec => (
                <div key={spec.label} className="bg-gray-50 p-4 rounded-2xl">
                  <p className="text-xs text-gray-400">{spec.label}</p>
                  <p className="font-bold text-sm text-gray-800 mt-1 flex items-center gap-1">{spec.icon}{spec.value}</p>
                </div>
              ))}
            </div>
            {equipment.features?.length > 0 && (
              <div>
                <h4 className="font-bold text-gray-900 text-sm mb-2">Key Features</h4>
                <div className="flex flex-wrap gap-2">
                  {equipment.features.map((f, i) => (
                    <span key={i} className="bg-agri-50 text-agri-800 text-xs font-semibold px-3 py-1.5 rounded-lg border border-agri-100/50">✓ {f}</span>
                  ))}
                </div>
              </div>
            )}
            {equipment.supportedCrops?.length > 0 && (
              <div>
                <h4 className="font-bold text-gray-900 text-sm mb-2">Supported Crops</h4>
                <div className="flex flex-wrap gap-2">
                  {equipment.supportedCrops.map((c, i) => (
                    <span key={i} className="bg-earth-50 text-earth-800 text-xs font-semibold px-3 py-1.5 rounded-lg border border-earth-100/50">🌾 {c}</span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* ── Ratings & Reviews Section ─────────────────────────────────── */}
          <div className="space-y-6">
            {/* Section header */}
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-extrabold text-gray-900 font-outfit flex items-center gap-2">
                <MessageSquare className="h-5 w-5 text-agri-600" />
                Ratings & Reviews
              </h2>
              {canReview && !showWriteForm && (
                <button
                  onClick={() => setShowWriteForm(true)}
                  className="flex items-center gap-2 bg-agri-600 hover:bg-agri-700 text-white font-bold text-sm px-5 py-2.5 rounded-2xl shadow-md transition"
                >
                  <Star className="h-4 w-4" /> Write a Review
                </button>
              )}
            </div>

            {/* Rating Breakdown */}
            {equipment.rating > 0 && (
              <RatingBreakdown
                rating={equipment.rating}
                ratingStats={equipment.ratingStats || {}}
                onFilter={setStarFilter}
                activeFilter={starFilter}
              />
            )}

            {/* Write Review Form */}
            {showWriteForm && canReview && (
              <WriteReviewForm
                bookingId={myBooking._id}
                equipmentName={equipment.name}
                hasDriver={!!myBooking.driverId}
                onSuccess={handleReviewSuccess}
                onCancel={() => setShowWriteForm(false)}
              />
            )}

            {/* Edit Review Form */}
            {editingReview && (
              <WriteReviewForm
                bookingId={editingReview.bookingId}
                equipmentName={equipment.name}
                hasDriver={!!editingReview.ratingDriver}
                existingReview={editingReview}
                onSuccess={handleReviewSuccess}
                onCancel={() => setEditingReview(null)}
              />
            )}

            {/* Sort & Filter bar */}
            {reviews.length > 0 && (
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-2xl px-4 py-2.5 shadow-sm">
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
                      className={`flex items-center gap-1 text-xs font-bold px-3 py-2 rounded-xl border transition ${
                        starFilter === s
                          ? 'bg-amber-50 border-amber-300 text-amber-700'
                          : 'bg-white border-gray-200 text-gray-600 hover:border-amber-200'
                      }`}
                    >
                      {s}<Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                    </button>
                  ))}
                </div>

                {/* Photos filter */}
                <button
                  onClick={() => setPhotosOnly(!photosOnly)}
                  className={`flex items-center gap-1.5 text-xs font-bold px-3 py-2 rounded-xl border transition ${
                    photosOnly ? 'bg-agri-50 border-agri-300 text-agri-700' : 'bg-white border-gray-200 text-gray-600 hover:border-agri-200'
                  }`}
                >
                  <ImageIcon className="h-3.5 w-3.5" /> With Photos
                </button>

                <span className="text-xs text-gray-400">{reviews.length} review{reviews.length !== 1 ? 's' : ''}</span>
              </div>
            )}

            {/* Reviews list */}
            {reviewLoading ? (
              <div className="flex justify-center py-8">
                <Loader className="h-6 w-6 text-agri-600 animate-spin" />
              </div>
            ) : reviews.length === 0 ? (
              <div className="bg-white rounded-3xl border border-gray-100 p-12 text-center shadow-sm">
                <Star className="h-12 w-12 text-gray-200 mx-auto mb-4" />
                <p className="font-bold text-gray-500">No reviews yet</p>
                <p className="text-xs text-gray-400 mt-1">
                  {starFilter > 0
                    ? `No ${starFilter}-star reviews found. Try a different filter.`
                    : 'Be the first to review this equipment after booking it.'}
                </p>
                {starFilter > 0 && (
                  <button onClick={() => setStarFilter(0)} className="mt-3 text-agri-600 font-bold text-xs hover:underline">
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
                    isOwner={isEquipmentOwner}
                    onEdit={rev => { setEditingReview(rev); setShowWriteForm(false); window.scrollTo({ top: document.getElementById('review-form')?.offsetTop || 0, behavior: 'smooth' }); }}
                    onDelete={handleDelete}
                  />
                ))}
              </div>
            )}

            {/* Prompt to book first */}
            {user?.role === 'farmer' && !myBooking && !isEquipmentOwner && (
              <div className="bg-agri-50 border border-agri-100 rounded-3xl p-6 text-center">
                <p className="text-sm font-semibold text-agri-800">Book this equipment to leave a review</p>
                <p className="text-xs text-gray-500 mt-1">Only verified customers who have used this equipment can submit reviews</p>
                <Link to={`/book/${equipment._id}`} className="mt-3 inline-block text-agri-600 font-bold text-sm hover:underline">
                  Book Now →
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* ── Right Sidebar ───────────────────────────────────────────────── */}
        <div className="space-y-6">
          <div className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm space-y-6 sticky top-24">
            <div>
              <p className="text-xs text-gray-400 font-bold uppercase tracking-wider">Rental Price</p>
              <p className="text-3xl font-extrabold text-agri-950 font-outfit mt-2">
                ₹{equipment.pricePerHour} <span className="text-sm text-gray-500 font-normal">/ hr</span>
              </p>
              <p className="text-sm font-semibold text-gray-600 mt-1">
                Or <span className="text-agri-600 font-bold">₹{equipment.pricePerDay}</span> / day
              </p>
            </div>

            {/* Inline rating in sidebar */}
            {equipment.rating > 0 && (
              <div className="bg-amber-50 border border-amber-100 rounded-2xl p-4 flex items-center gap-3">
                <div className="text-center">
                  <p className="text-2xl font-extrabold text-amber-700">{equipment.rating}</p>
                  <Star className="h-4 w-4 fill-amber-400 text-amber-400 mx-auto" />
                </div>
                <div className="text-xs text-gray-600">
                  <p className="font-bold">{equipment.ratingStats?.totalReviews || 0} Ratings</p>
                  <p className="text-gray-400">Verified customers</p>
                </div>
              </div>
            )}

            <div className="bg-agri-50/50 p-4 rounded-2xl border border-agri-100/50 space-y-1">
              <p className="text-xs text-agri-900 font-semibold">Service Radius: {equipment.serviceRadius || 50} km</p>
              <p className="text-[11px] text-gray-500">Equipment delivered directly to your farm</p>
            </div>

            <Link
              to={`/book/${equipment._id}`}
              className="w-full bg-agri-600 hover:bg-agri-700 text-white font-extrabold py-4 rounded-2xl shadow-xl flex items-center justify-center gap-2 transition duration-200"
            >
              Book This Equipment <ArrowRight className="h-5 w-5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EquipmentDetail;
