import { Star } from 'lucide-react';

export default function StarRating({ value, max = 5, size = 16, interactive = false, onChange }) {
  const stars = Array.from({ length: max }, (_, i) => i + 1);

  return (
    <div className="flex items-center gap-0.5">
      {stars.map(star => {
        const filled = star <= Math.round(value);
        const starEl = (
          <Star
            size={size}
            className={filled ? 'text-amber-400 fill-amber-400' : 'text-gray-300 fill-gray-100'}
          />
        );
        return interactive ? (
          <button
            key={star}
            type="button"
            onClick={() => onChange?.(star)}
            className="cursor-pointer hover:scale-110 transition-transform"
            aria-label={`${star} estrellas`}
          >
            {starEl}
          </button>
        ) : (
          <span key={star}>{starEl}</span>
        );
      })}
    </div>
  );
}
