import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

import api from "../services/api";
import StarRating from "../components/StarRating";
import "../styles/reviews.css";

const MAX_COMMENT = 500;

// Page: /reviews/create/:orderId
// The buyer rates a completed order and writes a comment.
function CreateReview() {
    const { orderId } = useParams();
    const navigate = useNavigate();

    const [order, setOrder] = useState(null);
    const [rating, setRating] = useState(0);
    const [comment, setComment] = useState("");

    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");

    // Load the order (to show the item) and check if it was already reviewed
    useEffect(() => {
        const loadPage = async () => {
            try {
                const myReviews = await api.get("/reviews/mine");
                const existing = myReviews.data.find((review) => review.order === orderId);

                // Already reviewed → go straight to the edit page
                if (existing) {
                    navigate(`/reviews/edit/${existing._id}`, { replace: true });
                    return;
                }
            } catch (err) {
                if (err.response?.status === 401) {
                    localStorage.removeItem("token");
                    navigate("/login");
                    return;
                }
            }

            try {
                // Order details come from UC3. If they are not available,
                // the form still works — the backend checks the order anyway.
                const response = await api.get(`/orders/${orderId}`);
                setOrder(response.data);
            } catch {
                setOrder(null);
            } finally {
                setLoading(false);
            }
        };

        loadPage();
    }, [orderId, navigate]);

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError("");

        // Check the form before sending it
        if (rating < 1 || rating > 5) {
            setError("Please choose a rating from 1 to 5 stars.");
            return;
        }

        if (comment.trim().length === 0) {
            setError("Please write a comment.");
            return;
        }

        if (comment.trim().length > MAX_COMMENT) {
            setError(`Your comment must be at most ${MAX_COMMENT} characters.`);
            return;
        }

        setSubmitting(true);

        try {
            // We only send the order ID. The server finds the product,
            // seller and reviewer itself, so they cannot be faked.
            await api.post("/reviews", {
                orderId,
                rating,
                comment: comment.trim()
            });

            navigate("/my-reviews", {
                state: { message: "Thank you! Your review has been posted." }
            });
        } catch (err) {
            setError(err.response?.data?.message || "Could not submit your review.");
            setSubmitting(false);
        }
    };

    if (loading) {
        return (
            <main className="reviews-page">
                <p className="review-muted">Loading...</p>
            </main>
        );
    }

    return (
        <main className="reviews-page">
            <div className="reviews-container narrow">
                <Link to={`/orders/${orderId}`} className="review-back-link">
                    ← Back to order
                </Link>

                <div className="review-panel">
                    <h1>Leave a review</h1>

                    {order?.product && (
                        <div className="review-item-preview">
                            {order.product.imageUrl ? (
                                <img src={order.product.imageUrl} alt={order.product.title} />
                            ) : (
                                <div className="review-item-placeholder">👕</div>
                            )}
                            <div>
                                <strong>{order.product.title}</strong>
                                {order.seller?.name && <p>Sold by {order.seller.name}</p>}
                            </div>
                        </div>
                    )}

                    {order && order.status !== "Completed" && (
                        <p className="review-error">
                            This order is {order.status}. You can review it once it is completed.
                        </p>
                    )}

                    <form onSubmit={handleSubmit} className="review-form" noValidate>
                        <label>Your rating</label>
                        <StarRating value={rating} onChange={setRating} size="large" />

                        <label htmlFor="review-comment">Your comment</label>
                        <textarea
                            id="review-comment"
                            rows="6"
                            maxLength={MAX_COMMENT}
                            placeholder="How was the item and the seller?"
                            value={comment}
                            onChange={(event) => setComment(event.target.value)}
                        />
                        <span className="review-counter">
                            {comment.length} / {MAX_COMMENT}
                        </span>

                        {error && <p className="review-error">{error}</p>}

                        <button
                            type="submit"
                            className="review-button"
                            disabled={submitting}
                        >
                            {submitting ? "Posting..." : "Post review"}
                        </button>
                    </form>
                </div>
            </div>
        </main>
    );
}

export default CreateReview;
