import React from 'react';
import { Star } from 'lucide-react';

/**
 * RatingBreakdown — Flipkart-style rating summary
 * Props:
 *   rating      {number}  average rating
 *   ratingStats {object}  { totalReviews, star5, star4, star3, star2, star1 }
 *   onFilter    {fn}      called with star number (or 0 to clear)
 *   activeFilter{number}  currently active star filter
 */
const RatingBreakdown = ({ rating = 0, ratingStats = {}, onFilter, activeFilter = 0 }) => {
  const total = ratingStats.totalReviews || 0;

  const getRatingLabel = (r) => {
    if (r >= 4.5) return { text: 'Excellent', color: 'text-green-600' };
    if (r >= 4.0) return { text: 'Very Good', color: 'text-green-500' };
    if (r >= 3.0) return { text: 'Good',      color: 'text-amber-500' };
    if (r >= 2.0) return { text: 'Average',   color: 'text-orange-500' };
    return               { text: 'Poor',      color: 'text-red-500'   };
  };

  const label = getRatingLabel(rating);

  const rows = [
    { star: 5, count: ratingStats.star5 || 0, color: 'bg-green-500' },
    { star: 4, count: ratingStats.star4 || 0, color: 'bg-green-400' },
    { star: 3, count: ratingStats.star3 || 0, color: 'bg-amber-400' },
    { star: 2, count: ratingStats.star2 || 0, color: 'bg-orange-400' },
    { star: 1, count: ratingStats.star1 || 0, color: 'bg-red-400'   },
  ];

  return (
    <div className="bg-white rounded-3xl border border-gray-100 p-6 shadow-sm">
      <div className="flex flex-col sm:flex-row gap-6 items-start sm:items-center">

        {/* Big average number */}
        <div className="shrink-0 text-center sm:border-r sm:border-gray-100 sm:pr-6 w-full sm:w-auto">
          <p className="text-6xl font-extrabold text-gray-900 font-outfit leading-none">
            {rating > 0 ? rating.toFixed(1) : '—'}
          </p>
          {/* Stars row */}
          <div className="flex justify-center gap-0.5 mt-2">
            {[1, 2, 3, 4, 5].map((s) => (
              <Star
                key={s}
                className={`h-4 w-4 ${
                  s <= Math.round(rating) ? 'fill-amber-400 text-amber-400' : 'fill-gray-200 text-gray-200'
                }`}
              />
            ))}
          </div>
          <p className={`text-sm font-bold mt-1.5 ${label.color}`}>{label.text}</p>
          <p className="text-xs text-gray-400 mt-0.5">{total} Ratings</p>
        </div>

        {/* Bar chart */}
        <div className="flex-1 w-full space-y-2">
          {rows.map(({ star, count, color }) => {
            const pct  = total > 0 ? Math.round((count / total) * 100) : 0;
            const active = activeFilter === star;
            return (
              <button
                key={star}
                type="button"
                onClick={() => onFilter && onFilter(active ? 0 : star)}
                className={`w-full flex items-center gap-3 group rounded-xl px-2 py-1 transition-colors duration-150 ${
                  active ? 'bg-agri-50' : 'hover:bg-gray-50'
                }`}
              >
                {/* Star label */}
                <span className="text-xs font-bold text-gray-700 w-3 text-right shrink-0">{star}</span>
                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400 shrink-0" />

                {/* Bar */}
                <div className="flex-1 bg-gray-100 rounded-full h-2 overflow-hidden">
                  <div
                    className={`${color} h-2 rounded-full transition-all duration-500`}
                    style={{ width: `${pct}%` }}
                  />
                </div>

                {/* Count */}
                <span className={`text-xs font-semibold w-6 text-right shrink-0 ${
                  active ? 'text-agri-600' : 'text-gray-500'
                }`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Active filter indicator */}
      {activeFilter > 0 && (
        <div className="mt-4 flex items-center gap-2 text-xs text-agri-700 bg-agri-50 border border-agri-100 rounded-xl px-3 py-2">
          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
          <span>Showing only <strong>{activeFilter}-star</strong> reviews</span>
          <button
            onClick={() => onFilter && onFilter(0)}
            className="ml-auto text-agri-600 font-bold hover:underline"
          >
            Clear
          </button>
        </div>
      )}
    </div>
  );
};

export default RatingBreakdown;
