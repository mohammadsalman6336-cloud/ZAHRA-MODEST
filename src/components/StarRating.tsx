import React from 'react';
import { Star } from 'lucide-react';

interface StarRatingProps {
  rating: number;
  size?: number;
  showValue?: boolean;
  reviewCount?: number;
}

export const StarRating: React.FC<StarRatingProps> = ({
  rating,
  size = 13,
  showValue = true,
  reviewCount,
}) => {
  const fullStars = Math.floor(rating);
  const hasHalf = rating - fullStars >= 0.3;

  return (
    <div className="inline-flex items-center gap-1 text-secondary">
      <div className="flex items-center gap-0.5" aria-label={`Rated ${rating.toFixed(1)} out of 5`}>
        {[0, 1, 2, 3, 4].map((idx) => {
          const filled = idx < fullStars || (idx === fullStars && hasHalf);
          return (
            <Star
              key={idx}
              size={size}
              className={filled ? 'fill-secondary text-secondary' : 'text-outline-variant'}
              strokeWidth={1.75}
            />
          );
        })}
      </div>
      {showValue && (
        <span className="text-xs text-on-surface-variant ml-0.5 tabular-nums font-medium">
          {rating.toFixed(1)}
        </span>
      )}
      {typeof reviewCount === 'number' && (
        <span className="text-xs text-outline tabular-nums">
          ({reviewCount.toLocaleString()} reviews)
        </span>
      )}
    </div>
  );
};
