import React, { useState, useRef } from 'react';
import { Star, Upload, X, Loader, CheckCircle2, AlertCircle } from 'lucide-react';
import StarRating from './StarRating';
import api from '../services/api';

/**
 * WriteReviewForm — full Flipkart-style review submission form
 * Props:
 *   bookingId     {string}
 *   equipmentName {string}
 *   hasDriver     {boolean}
 *   onSuccess     {fn}      called after successful submission
 *   onCancel      {fn}      called when user cancels
 *   existingReview{object}  if editing an existing review
 */
const WriteReviewForm = ({ bookingId, equipmentName, hasDriver = false, onSuccess, onCancel, existingReview }) => {
  const isEdit = !!existingReview;

  const [rating,       setRating]       = useState(existingReview?.rating       || 0);
  const [ratingOwner,  setRatingOwner]  = useState(existingReview?.ratingOwner  || 0);
  const [ratingDriver, setRatingDriver] = useState(existingReview?.ratingDriver || 0);
  const [title,        setTitle]        = useState(existingReview?.title        || '');
  const [text,         setText]         = useState(existingReview?.reviewText   || '');
  const [images,       setImages]       = useState([]);
  const [previews,     setPreviews]     = useState([]);
  const [loading,      setLoading]      = useState(false);
  const [error,        setError]        = useState('');
  const [success,      setSuccess]      = useState('');
  const fileRef = useRef(null);

  const ratingLabels = ['', 'Poor', 'Average', 'Good', 'Very Good', 'Excellent'];

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    if (images.length + files.length > 5) {
      setError('Maximum 5 photos allowed');
      return;
    }
    setImages(prev => [...prev, ...files]);
    const newPreviews = files.map(f => URL.createObjectURL(f));
    setPreviews(prev => [...prev, ...newPreviews]);
    setError('');
  };

  const removeImage = (index) => {
    setImages(prev => prev.filter((_, i) => i !== index));
    setPreviews(prev => {
      URL.revokeObjectURL(prev[index]);
      return prev.filter((_, i) => i !== index);
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (rating === 0) { setError('Please select a star rating'); return; }
    if (text.trim().length < 10) { setError('Review must be at least 10 characters'); return; }

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const formData = new FormData();
      if (!isEdit) formData.append('bookingId', bookingId);
      formData.append('rating',      rating);
      formData.append('ratingOwner', ratingOwner || 0);
      if (hasDriver) formData.append('ratingDriver', ratingDriver || 0);
      formData.append('title',       title.trim());
      formData.append('reviewText',  text.trim());
      images.forEach(img => formData.append('images', img));

      const res = isEdit
        ? await api.put(`/reviews/${existingReview._id}`, formData, { headers: { 'Content-Type': 'multipart/form-data' } })
        : await api.post('/reviews', formData, { headers: { 'Content-Type': 'multipart/form-data' } });

      if (res.data.success) {
        setSuccess(isEdit ? 'Review updated successfully!' : 'Thank you! Your review has been submitted.');
        setTimeout(() => onSuccess?.(res.data.data), 1500);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit review. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-sm p-8 space-y-6">

      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h3 className="text-lg font-extrabold text-gray-900">
            {isEdit ? 'Edit Your Review' : 'Rate & Review'}
          </h3>
          <p className="text-xs text-gray-500 mt-0.5">{equipmentName}</p>
        </div>
        {onCancel && (
          <button onClick={onCancel} className="text-gray-400 hover:text-gray-600 p-1">
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      {/* Alerts */}
      {success && (
        <div className="flex items-center gap-2 bg-green-50 border border-green-100 text-green-700 p-4 rounded-2xl text-sm">
          <CheckCircle2 className="h-5 w-5 shrink-0" />
          <span>{success}</span>
        </div>
      )}
      {error && (
        <div className="flex items-center gap-2 bg-red-50 border border-red-100 text-red-700 p-4 rounded-2xl text-sm">
          <AlertCircle className="h-5 w-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">

        {/* ── Star Ratings ────────────────────────────────────────── */}
        <div className="space-y-4">
          {/* Equipment rating */}
          <div className="bg-amber-50 border border-amber-100 rounded-2xl p-5">
            <div className="flex items-center justify-between mb-3">
              <p className="text-sm font-bold text-gray-700">Equipment Quality <span className="text-red-400">*</span></p>
              {rating > 0 && (
                <span className="text-sm font-bold text-amber-600">{ratingLabels[rating]}</span>
              )}
            </div>
            <StarRating value={rating} onChange={setRating} size="lg" showLabel={false} />
            <p className="text-xs text-gray-400 mt-2">Tap to rate the equipment performance</p>
          </div>

          {/* Sub-ratings */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-blue-50 border border-blue-100 rounded-2xl p-4">
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs font-bold text-gray-700">Owner Service</p>
                {ratingOwner > 0 && <span className="text-xs font-bold text-blue-600">{ratingLabels[ratingOwner]}</span>}
              </div>
              <StarRating value={ratingOwner} onChange={setRatingOwner} size="md" showLabel={false} />
            </div>
            {hasDriver && (
              <div className="bg-purple-50 border border-purple-100 rounded-2xl p-4">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-xs font-bold text-gray-700">Driver Performance</p>
                  {ratingDriver > 0 && <span className="text-xs font-bold text-purple-600">{ratingLabels[ratingDriver]}</span>}
                </div>
                <StarRating value={ratingDriver} onChange={setRatingDriver} size="md" showLabel={false} />
              </div>
            )}
          </div>
        </div>

        {/* ── Review Title ─────────────────────────────────────────── */}
        <div>
          <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
            Review Title
          </label>
          <input
            type="text"
            value={title}
            onChange={e => setTitle(e.target.value)}
            maxLength={120}
            className="w-full px-4 py-3 border border-gray-200 rounded-2xl text-sm focus:outline-none focus:border-agri-500 focus:ring-1 focus:ring-agri-500"
            placeholder="Summarise your experience in one line..."
          />
          <p className="text-[10px] text-gray-400 mt-1 text-right">{title.length}/120</p>
        </div>

        {/* ── Review Text ──────────────────────────────────────────── */}
        <div>
          <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
            Detailed Review <span className="text-red-400">*</span>
          </label>
          <textarea
            required
            value={text}
            onChange={e => setText(e.target.value)}
            rows={5}
            minLength={10}
            maxLength={2000}
            className="w-full px-4 py-3 border border-gray-200 rounded-2xl text-sm focus:outline-none focus:border-agri-500 focus:ring-1 focus:ring-agri-500 resize-none"
            placeholder="Describe equipment condition, operator punctuality, service quality, any issues faced..."
          />
          <div className="flex justify-between mt-1">
            <p className="text-[10px] text-gray-400">Minimum 10 characters</p>
            <p className="text-[10px] text-gray-400">{text.length}/2000</p>
          </div>
        </div>

        {/* ── Photo Upload ─────────────────────────────────────────── */}
        <div>
          <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
            Add Photos <span className="text-gray-400">(optional, max 5)</span>
          </label>
          <div className="flex flex-wrap gap-3">
            {/* Existing previews */}
            {previews.map((src, i) => (
              <div key={i} className="relative group">
                <img src={src} alt={`Preview ${i+1}`} className="h-20 w-20 object-cover rounded-2xl border border-gray-200" />
                <button
                  type="button"
                  onClick={() => removeImage(i)}
                  className="absolute -top-2 -right-2 h-5 w-5 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            ))}

            {/* Upload button */}
            {images.length < 5 && (
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="h-20 w-20 border-2 border-dashed border-gray-300 rounded-2xl flex flex-col items-center justify-center hover:border-agri-400 hover:bg-agri-50 transition group"
              >
                <Upload className="h-5 w-5 text-gray-400 group-hover:text-agri-500" />
                <span className="text-[10px] text-gray-400 group-hover:text-agri-500 mt-1">Add Photo</span>
              </button>
            )}
          </div>
          <input
            ref={fileRef}
            type="file"
            accept="image/jpeg,image/jpg,image/png,image/webp"
            multiple
            onChange={handleImageChange}
            className="hidden"
          />
          <p className="text-[10px] text-gray-400 mt-2">JPG, PNG or WebP · Max 5MB each</p>
        </div>

        {/* ── Submit ───────────────────────────────────────────────── */}
        <div className="flex items-center gap-3 pt-2">
          <button
            type="submit"
            disabled={loading || rating === 0}
            className="flex items-center gap-2 bg-agri-600 hover:bg-agri-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-extrabold text-sm px-8 py-3.5 rounded-2xl shadow-lg transition duration-150"
          >
            {loading ? (
              <><Loader className="h-4 w-4 animate-spin" /> {isEdit ? 'Saving...' : 'Submitting...'}</>
            ) : (
              <><Star className="h-4 w-4" /> {isEdit ? 'Update Review' : 'Submit Review'}</>
            )}
          </button>
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="text-sm font-semibold text-gray-500 px-4 py-3.5 rounded-2xl border border-gray-200 hover:bg-gray-50 transition"
            >
              Cancel
            </button>
          )}
        </div>
      </form>
    </div>
  );
};

export default WriteReviewForm;
