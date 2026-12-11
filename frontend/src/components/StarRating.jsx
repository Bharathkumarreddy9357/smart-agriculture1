import React, { useState } from 'react';
import { Star } from 'lucide-react';

/**
 * StarRating — interactive or readonly star picker
 * Props:
 *   value      {number}   current rating 1-5 (0 = unset)
 *   onChange   {fn}       called with number when user clicks
 *   readonly   {boolean}  display-only mode
 *   size       'xs'|'sm'|'md'|'lg'
 *   label      {string}   optional label shown above stars
 *   showLabel  {boolean}  show "X / 5" text next to stars (default true when interactive)
 */
const StarRating = ({ value = 0, onChange, readonly = false, size = 'md', label, showLabel }) => {
  const [hovered, setHovered] = useState(0);

  const sizes = { xs: 'h-3 w-3', sm: 'h-4 w-4', md: 'h-6 w-6', lg: 'h-8 w-8' };
  const icon  = sizes[size] || sizes.md;
  const fill  = hovered || value;
  const show  = showLabel !== undefined ? showLabel : !readonly;

  return (
    <div className="inline-flex flex-col gap-1">
      {label && <p className="text-xs font-semibold text-gray-600">{label}</p>}
      <div className="flex items-center gap-0.5">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            disabled={readonly}
            onClick={() => !readonly && onChange?.(star)}
            onMouseEnter={() => !readonly && setHovered(star)}
            onMouseLeave={() => !readonly && setHovered(0)}
            className={`transition-transform duration-75 focus:outline-none ${
              readonly ? 'cursor-default' : 'cursor-pointer hover:scale-110 active:scale-95'
            }`}
          >
            <Star
              className={`${icon} transition-colors duration-75 ${
                star <= fill
                  ? 'fill-amber-400 text-amber-400'
                  : 'fill-gray-200 text-gray-200'
              }`}
            />
          </button>
        ))}
        {show && value > 0 && (
          <span className="ml-1.5 text-xs font-bold text-amber-600">{value}/5</span>
        )}
      </div>
    </div>
  );
};

export default StarRating;
