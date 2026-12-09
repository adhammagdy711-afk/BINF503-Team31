import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

import api from "../services/api";
import StarRating from "../components/StarRating";
import "../styles/reviews.css";

const MAX_COMMENT = 500;

// Page: /reviews/edit/:reviewId
// The reviewer changes the rating or comment of their own review.
function EditReview() {
    const { reviewId } = useParams();
    const navigate = useNavigate();

    const [review, setReview] = useState(null);
    const [rating, setRating] = useState(0);
    const [comment, setComment] = useState("");

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [notAllowed, setNotAllowed] = useState(false);

    // Load the review and the logged-in user
    useEffect(() => {
        const loadReview = async () => {
            try {
                const [reviewResponse, userResponse] = await Promise.all([
                    api.get(`/reviews/${reviewId}`),
                    api.get("/auth/me")
                ]);

                const loaded = reviewResponse.data;

                // Only the person who wrote the review may edit it
                if (loaded.reviewer?._id !== userResponse.data._id) {
                    setNotAllowed(true);
                }

                setReview(loaded);
                setRating(loaded.rating);
                setComment(loaded.comment);
            } catch (err) {
                if (err.response?.status === 401) {
                    localStorage.removeItem("token");
                    navigate("/login");
                    return;
                }
                setError(err.response?.data?.message || "Could not load this review.");
            } finally {
                setLoading(false);
            }
        };

        loadReview();
    }, [reviewId, navigate]);

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError("");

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

        setSaving(true);

        try {
            await api.put(`/reviews/${reviewId}`, {
                rating,
                comment: comment.trim()
            });

            navigate("/my-reviews", {
                state: { message: "Your review has been updated." }
            });
        } catch (err) {
            setError(err.response?.data?.message || "Could not update your review.");
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <main className="reviews-page">
                <p className="review-muted">Loading review...</p>
            </main>
        );
    }

    if (!review || notAllowed) {
        return (
            <main className="reviews-page">
                <div className="reviews-container narrow review-panel review-empty">
                    <h1>Review not available</h1>
                    <p>{notAllowed ? "You can only edit your own reviews." : error}</p>
                    <Link to="/my-reviews" className="review-button secondary">
                        Back to my reviews
                    </Link>
                </div>
            </main>
        );
    }

    const productTitle =
        typeof review.product === "object" && review.product?.title
            ? review.product.title
            : null;

    return (
        <main className="reviews-page">
            <div className="reviews-container narrow">
                <Link to="/my-reviews" className="review-back-link">
                    ← Back to my reviews
                </Link>

                <div className="review-panel">
                    <h1>Edit your review</h1>

                    {productTitle && (
                        <p className="review-muted">
                            Item: <strong>{productTitle}</strong>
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
                            value={comment}
                            onChange={(event) => setComment(event.target.value)}
                        />
                        <span className="review-counter">
                            {comment.length} / {MAX_COMMENT}
                        </span>

                        {error && <p className="review-error">{error}</p>}

                        <div className="review-form-actions">
                            <button
                                type="submit"
                                className="review-button"
                                disabled={saving}
                            >
                                {saving ? "Saving..." : "Save changes"}
                            </button>
                            <Link to="/my-reviews" className="review-button secondary">
                                Cancel
                            </Link>
                        </div>
                    </form>
                </div>
            </div>
        </main>
    );
}

export default EditReview;
