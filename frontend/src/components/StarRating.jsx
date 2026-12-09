import { useState } from "react";

// Shows 5 stars.
// - If onChange is given, the user can click a star to choose a rating.
// - If onChange is NOT given, the stars are display-only (e.g. an average like 4.3).
function StarRating({ value = 0, onChange, size = "medium" }) {
    const [hovered, setHovered] = useState(0);
    const stars = [1, 2, 3, 4, 5];

    // Display-only: fill each star partly, so 4.3 shows 4 full stars + 30% of the 5th
    if (!onChange) {
        return (
            <span
                className={`review-stars review-stars-${size}`}
                aria-label={`Rated ${value} out of 5`}
            >
                {stars.map((star) => {
                    const fill = Math.max(0, Math.min(1, value - (star - 1))) * 100;

                    return (
                        <span key={star} className="review-star">
                            <span className="review-star-empty">★</span>
                            <span
                                className="review-star-filled"
                                style={{ width: `${fill}%` }}
                            >
                                ★
                            </span>
                        </span>
                    );
                })}
            </span>
        );
    }

    // Clickable: used on the Create and Edit review forms
    const shown = hovered || value;

    return (
        <div
            className={`review-stars review-stars-${size} review-stars-input`}
            role="radiogroup"
            aria-label="Choose a rating"
            onMouseLeave={() => setHovered(0)}
        >
            {stars.map((star) => (
                <button
                    key={star}
                    type="button"
                    role="radio"
                    aria-checked={value === star}
                    aria-label={`${star} star${star > 1 ? "s" : ""}`}
                    className={`review-star-button ${star <= shown ? "active" : ""}`}
                    onClick={() => onChange(star)}
                    onMouseEnter={() => setHovered(star)}
                >
                    ★
                </button>
            ))}
        </div>
    );
}

export default StarRating;
