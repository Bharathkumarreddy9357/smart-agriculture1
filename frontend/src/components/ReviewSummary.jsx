import React from 'react';
import { Star, ThumbsUp } from 'lucide-react';

/**
 * ReviewSummary - shows average rating, total count, and breakdown bars
 * Props: reviews (array of review objects)
 */
const ReviewSummary = ({ reviews = [] }) => {
  if (reviews.length === 0) return null;

  const total = reviews.length;
  const avg = (reviews.reduce((sum, r) => sum + r.rating, 0) / total).toFixed(1);

  // Count per star level
  const counts = [5, 4, 3, 2, 1].map((star) => ({
    star,
    count: reviews.filter((r) => Math.round(r.rating) === star).length,
  }));

  return (
    <div className="bg-agri-50/60 border border-agri-100 rounded-3xl p-6 flex flex-col sm:flex-row gap-6 items-center">
      {/* Average big number */}
      <div className="text-center shrink-0">
        <p className="text-6xl font-extrabold text-agri-700 font-outfit leading-none">{avg}</p>
        <div className="flex justify-center mt-2 gap-0.5">
          {[1, 2, 3, 4, 5].map((s) => (
            <Star
              key={s}
              className={`h-4 w-4 ${
                s <= Math.round(parseFloat(avg))
                  ? 'fill-amber-400 text-amber-400'
                  : 'fill-gray-200 text-gray-200'
              }`}
            />
          ))}
        </div>
        <p className="text-xs text-gray-500 mt-1">{total} review{total !== 1 ? 's' : ''}</p>
      </div>

      {/* Breakdown bars */}
      <div className="flex-1 w-full space-y-2">
        {counts.map(({ star, count }) => {
          const pct = total > 0 ? Math.round((count / total) * 100) : 0;
          return (
            <div key={star} className="flex items-center gap-3">
              <span className="text-xs font-bold text-gray-600 w-4 text-right">{star}</span>
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400 shrink-0" />
              <div className="flex-1 bg-gray-200 rounded-full h-2 overflow-hidden">
                <div
                  className="bg-amber-400 h-2 rounded-full transition-all duration-500"
                  style={{ width: `${pct}%` }}
                />
              </div>
              <span className="text-xs text-gray-500 w-8 text-right">{count}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ReviewSummary;
