import { useEffect, useState } from "react";
import api from "../services/api";
import ReviewCard from "./ReviewCard";
import StarRating from "./StarRating";
import "../styles/reviews.css";

// Shows the average rating and all reviews for ONE product or ONE seller.
// Usage on the product details page (UC2):
//   <ReviewList productId={product._id} />
// Usage for a seller:
//   <ReviewList sellerId={product.seller._id} />
function ReviewList({ productId, sellerId, title = "Reviews" }) {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Which backend address to ask: product reviews or seller reviews
    const url = productId
        ? `/reviews/product/${productId}`
        : sellerId
            ? `/reviews/seller/${sellerId}`
            : null;

    useEffect(() => {
        if (!url) {
            return;
        }

        const loadReviews = async () => {
            try {
                const response = await api.get(url);
                setData(response.data);
            } catch (err) {
                setError(err.response?.data?.message || "Could not load reviews.");
            } finally {
                setLoading(false);
            }
        };

        loadReviews();
    }, [url]);

    if (!url) {
        return null;
    }

    return (
        <section className="review-list">
            <div className="review-list-header">
                <h2>{title}</h2>

                {data && data.totalReviews > 0 && (
                    <div className="review-summary">
                        <span className="review-summary-number">
                            {data.averageRating.toFixed(1)}
                        </span>
                        <StarRating value={data.averageRating} />
                        <span className="review-summary-count">
                            {data.totalReviews} review{data.totalReviews === 1 ? "" : "s"}
                        </span>
                    </div>
                )}
            </div>

            {loading && <p className="review-muted">Loading reviews...</p>}

            {error && <p className="review-error">{error}</p>}

            {!loading && !error && data?.reviews.length === 0 && (
                <p className="review-muted">No reviews yet.</p>
            )}

            {!loading &&
                !error &&
                data?.reviews.map((review) => (
                    <ReviewCard
                        key={review._id}
                        review={review}
                        showProduct={Boolean(sellerId)}
                    />
                ))}
        </section>
    );
}

export default ReviewList;
