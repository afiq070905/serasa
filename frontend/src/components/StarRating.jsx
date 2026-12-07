import { useState } from "react";
import Icon from "./Icon";

export default function StarRating({ value, onChange }) {
  const [hover, setHover] = useState(0);
  const shown = hover || value;

  return (
    <div className="flex gap-3" role="radiogroup" aria-label="Rating konsultasi">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          role="radio"
          aria-checked={value === n}
          aria-label={n + " bintang"}
          onClick={() => onChange(n)}
          onMouseEnter={() => setHover(n)}
          onMouseLeave={() => setHover(0)}
          className="text-brand-700 transition hover:scale-110 active:scale-95"
        >
          <Icon name="star" size={40} fill={n <= shown} />
        </button>
      ))}
    </div>
  );
}