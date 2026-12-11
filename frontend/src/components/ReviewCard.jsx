import React, { useState } from 'react';
import { Star, ThumbsUp, ThumbsDown, ShieldCheck, Pencil, Trash2, MessageSquare, ChevronDown, ChevronUp, Image as ImageIcon } from 'lucide-react';
import StarRating from './StarRating';
import api from '../services/api';

/**
 * ReviewCard — Flipkart-style single review display
 * Props:
 *   review        {object}
 *   currentUser   {object}  logged-in user (or null)
 *   isOwner       {boolean} is the logged-in user the equipment owner?
 *   onEdit        {fn}      callback(review) to open edit form
 *   onDelete      {fn}      callback(reviewId) after delete
 *   onVoteUpdate  {fn}      callback(reviewId, data) after vote
 */
const ReviewCard = ({ review: initialReview, currentUser, isOwner, onEdit, onDelete, onVoteUpdate }) => {
  const [review, setReview]       = useState(initialReview);
  const [voteLoading, setVoting]  = useState(false);
  const [showImages, setImages]   = useState(false);
  const [showReply, setReply]     = useState(false);
  const [replyText, setReplyText] = useState(review.ownerReply?.text || '');
  const [replyLoading, setRLoading] = useState(false);
  const [replyError, setRError]   = useState('');
  const [deleting, setDeleting]   = useState(false);

  const isMine = currentUser && review.farmerId?._id === currentUser.id;

  const userVote = currentUser
    ? (review.helpfulVotes || []).some(v => v === currentUser.id || v?._id === currentUser.id || v?.toString?.() === currentUser.id)
      ? 'helpful'
      : (review.notHelpfulVotes || []).some(v => v === currentUser.id || v?._id === currentUser.id || v?.toString?.() === currentUser.id)
        ? 'not_helpful'
        : null
    : null;

  const handleVote = async (type) => {
    if (!currentUser || isMine) return;
    setVoting(true);
    try {
      const res = await api.patch(`/reviews/${review._id}/helpful`, { type });
      if (res.data.success) {
        const updated = {
          ...review,
          helpfulCount:    res.data.helpfulCount,
          notHelpfulCount: res.data.notHelpfulCount
        };
        setReview(updated);
        onVoteUpdate?.(review._id, res.data);
      }
    } catch (e) { console.error(e); }
    finally { setVoting(false); }
  };

  const handleDelete = async () => {
    if (!window.confirm('Delete this review? This cannot be undone.')) return;
    setDeleting(true);
    try {
      await api.delete(`/reviews/${review._id}`);
      onDelete?.(review._id);
    } catch (e) { console.error(e); }
    finally { setDeleting(false); }
  };

  const handleReplySubmit = async (e) => {
    e.preventDefault();
    if (!replyText.trim()) return;
    setRLoading(true);
    setRError('');
    try {
      const res = await api.post(`/reviews/${review._id}/reply`, { text: replyText });
      if (res.data.success) {
        setReview(prev => ({ ...prev, ownerReply: res.data.data }));
        setReply(false);
      }
    } catch (err) {
      setRError(err.response?.data?.message || 'Failed to post reply');
    } finally { setRLoading(false); }
  };

  const handleDeleteReply = async () => {
    if (!window.confirm('Delete your reply?')) return;
    try {
      await api.delete(`/reviews/${review._id}/reply`);
      setReview(prev => ({ ...prev, ownerReply: { text: '', repliedAt: null } }));
      setReplyText('');
    } catch (e) { console.error(e); }
  };

  const stars     = review.rating || 0;
  const hasImages = review.images?.length > 0;
  const hasReply  = review.ownerReply?.text;

  return (
    <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 space-y-4 hover:shadow-md transition-shadow duration-200">

      {/* ── Header ─────────────────────────────────────────────────── */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          {/* Avatar */}
          <div className={`h-10 w-10 rounded-full flex items-center justify-center font-bold text-sm uppercase shrink-0 ${
            isMine ? 'bg-agri-600 text-white' : 'bg-agri-100 text-agri-700'
          }`}>
            {review.farmerId?.name?.charAt(0) || 'F'}
          </div>

          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-bold text-sm text-gray-800">{review.farmerId?.name || 'Farmer'}</span>
              {isMine && (
                <span className="text-[9px] font-bold bg-agri-100 text-agri-700 px-2 py-0.5 rounded-full">YOU</span>
              )}
              {review.isVerifiedBooking && (
                <span className="flex items-center gap-1 text-[10px] font-bold text-green-700 bg-green-50 border border-green-100 px-2 py-0.5 rounded-full">
                  <ShieldCheck className="h-3 w-3" /> Verified Booking
                </span>
              )}
            </div>
            <p className="text-[10px] text-gray-400 mt-0.5">
              {new Date(review.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
            </p>
          </div>
        </div>

        {/* Rating badge */}
        <div className={`flex items-center gap-1 px-3 py-1.5 rounded-full font-bold text-sm shrink-0 ${
          stars >= 4 ? 'bg-green-50 text-green-700 border border-green-100'
          : stars >= 3 ? 'bg-amber-50 text-amber-700 border border-amber-100'
          : 'bg-red-50 text-red-700 border border-red-100'
        }`}>
          {stars}
          <Star className={`h-3.5 w-3.5 ${
            stars >= 4 ? 'fill-green-500 text-green-500'
            : stars >= 3 ? 'fill-amber-400 text-amber-400'
            : 'fill-red-400 text-red-400'
          }`} />
        </div>
      </div>

      {/* ── Star rows ──────────────────────────────────────────────── */}
      <div className="flex flex-wrap gap-3">
        <StarRating value={review.rating} readonly size="sm" />
        {review.ratingOwner && (
          <div className="flex items-center gap-1.5 text-[10px] font-semibold text-blue-700 bg-blue-50 border border-blue-100 px-2.5 py-1 rounded-full">
            Owner: <StarRating value={review.ratingOwner} readonly size="xs" showLabel={false} />
          </div>
        )}
        {review.ratingDriver && (
          <div className="flex items-center gap-1.5 text-[10px] font-semibold text-purple-700 bg-purple-50 border border-purple-100 px-2.5 py-1 rounded-full">
            Driver: <StarRating value={review.ratingDriver} readonly size="xs" showLabel={false} />
          </div>
        )}
      </div>

      {/* ── Title & Text ───────────────────────────────────────────── */}
      {review.title && (
        <p className="font-bold text-gray-800 text-sm">{review.title}</p>
      )}
      {review.reviewText && (
        <p className="text-sm text-gray-600 leading-relaxed">{review.reviewText}</p>
      )}

      {/* ── Review Images ──────────────────────────────────────────── */}
      {hasImages && (
        <div>
          <button
            onClick={() => setImages(!showImages)}
            className="flex items-center gap-1.5 text-xs font-semibold text-agri-600 hover:text-agri-700"
          >
            <ImageIcon className="h-4 w-4" />
            {review.images.length} Photo{review.images.length > 1 ? 's' : ''}
            {showImages ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
          </button>
          {showImages && (
            <div className="flex flex-wrap gap-2 mt-2">
              {review.images.map((img, i) => (
                <a key={i} href={`${import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000'}${img}`} target="_blank" rel="noreferrer">
                  <img
                    src={`${import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000'}${img}`}
                    alt={`Review image ${i + 1}`}
                    className="h-20 w-20 object-cover rounded-xl border border-gray-200 hover:opacity-80 transition"
                  />
                </a>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ── Owner Reply ────────────────────────────────────────────── */}
      {hasReply && (
        <div className="bg-agri-50 border border-agri-100 rounded-2xl p-4 space-y-1">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold text-agri-700">Owner's Response</p>
            <div className="flex items-center gap-1">
              <p className="text-[10px] text-gray-400">
                {review.ownerReply.repliedAt
                  ? new Date(review.ownerReply.repliedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
                  : ''}
              </p>
              {isOwner && (
                <button onClick={handleDeleteReply} className="text-red-400 hover:text-red-600 ml-2">
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>
          <p className="text-xs text-gray-700 leading-relaxed">{review.ownerReply.text}</p>
        </div>
      )}

      {/* ── Owner Reply Form ───────────────────────────────────────── */}
      {isOwner && !hasReply && (
        <div>
          {!showReply ? (
            <button
              onClick={() => setReply(true)}
              className="flex items-center gap-1.5 text-xs font-semibold text-agri-600 hover:text-agri-700"
            >
              <MessageSquare className="h-4 w-4" /> Reply to this review
            </button>
          ) : (
            <form onSubmit={handleReplySubmit} className="space-y-3">
              {replyError && <p className="text-xs text-red-500">{replyError}</p>}
              <textarea
                value={replyText}
                onChange={e => setReplyText(e.target.value)}
                rows={3}
                placeholder="Write a professional response to this review..."
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none focus:border-agri-500 resize-none"
              />
              <div className="flex gap-2">
                <button
                  type="submit"
                  disabled={replyLoading || !replyText.trim()}
                  className="bg-agri-600 hover:bg-agri-700 disabled:bg-gray-300 text-white text-xs font-bold px-4 py-2 rounded-xl transition"
                >
                  {replyLoading ? 'Posting...' : 'Post Reply'}
                </button>
                <button
                  type="button"
                  onClick={() => setReply(false)}
                  className="text-xs font-semibold text-gray-500 px-4 py-2 rounded-xl border border-gray-200 hover:bg-gray-50"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      {/* ── Bottom Bar ─────────────────────────────────────────────── */}
      <div className="flex items-center justify-between pt-2 border-t border-gray-50">
        <div className="flex items-center gap-2">
          {/* Helpful? label */}
          {currentUser && !isMine && (
            <span className="text-xs text-gray-400 mr-1">Helpful?</span>
          )}

          {/* Yes button */}
          {currentUser && !isMine && (
            <button
              onClick={() => handleVote('helpful')}
              disabled={voteLoading}
              className={`flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full border transition duration-150 ${
                userVote === 'helpful'
                  ? 'bg-green-50 border-green-200 text-green-700'
                  : 'bg-white border-gray-200 text-gray-500 hover:border-agri-300 hover:text-agri-600'
              }`}
            >
              <ThumbsUp className={`h-3.5 w-3.5 ${userVote === 'helpful' ? 'fill-green-500' : ''}`} />
              Yes ({review.helpfulCount ?? (review.helpfulVotes?.length || 0)})
            </button>
          )}

          {/* No button */}
          {currentUser && !isMine && (
            <button
              onClick={() => handleVote('not_helpful')}
              disabled={voteLoading}
              className={`flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full border transition duration-150 ${
                userVote === 'not_helpful'
                  ? 'bg-red-50 border-red-200 text-red-600'
                  : 'bg-white border-gray-200 text-gray-500 hover:border-red-200 hover:text-red-500'
              }`}
            >
              <ThumbsDown className={`h-3.5 w-3.5 ${userVote === 'not_helpful' ? 'fill-red-400' : ''}`} />
              No ({review.notHelpfulCount ?? (review.notHelpfulVotes?.length || 0)})
            </button>
          )}
        </div>

        {/* Edit / Delete (own review) */}
        {isMine && (
          <div className="flex items-center gap-2">
            <button
              onClick={() => onEdit?.(review)}
              className="flex items-center gap-1 text-xs font-semibold text-gray-500 hover:text-agri-600 px-2 py-1.5 rounded-lg hover:bg-agri-50 transition"
            >
              <Pencil className="h-3.5 w-3.5" /> Edit
            </button>
            <button
              onClick={handleDelete}
              disabled={deleting}
              className="flex items-center gap-1 text-xs font-semibold text-gray-500 hover:text-red-600 px-2 py-1.5 rounded-lg hover:bg-red-50 transition"
            >
              <Trash2 className="h-3.5 w-3.5" /> {deleting ? '...' : 'Delete'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ReviewCard;
