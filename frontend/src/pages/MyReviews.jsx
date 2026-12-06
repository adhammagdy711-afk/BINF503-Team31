import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

import api from "../services/api";
import ReviewCard from "../components/ReviewCard";
import "../styles/reviews.css";

// Page: /my-reviews
// Lists every review the logged-in user has written, with Edit and Delete.
function MyReviews() {
    const navigate = useNavigate();
    const location = useLocation();

    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [message, setMessage] = useState(location.state?.message || "");

    useEffect(() => {
        const loadReviews = async () => {
            try {
                const response = await api.get("/reviews/mine");
                setReviews(response.data);
            } catch (err) {
                if (err.response?.status === 401) {
                    localStorage.removeItem("token");
                    navigate("/login");
                    return;
                }
                setError(err.response?.data?.message || "Could not load your reviews.");
            } finally {
                setLoading(false);
            }
        };

        loadReviews();
    }, [navigate]);

    const handleDelete = async (reviewId) => {
        if (!window.confirm("Delete this review? This cannot be undone.")) {
            return;
        }

        setError("");
        setMessage("");

        try {
            await api.delete(`/reviews/${reviewId}`);
            // Remove it from the list on screen
            setReviews((current) => current.filter((review) => review._id !== reviewId));
            setMessage("Your review has been deleted.");
        } catch (err) {
            setError(err.response?.data?.message || "Could not delete the review.");
        }
    };

    return (
        <main className="reviews-page">
            <div className="reviews-container">
                <div className="reviews-header">
                    <h1>My Reviews</h1>
                    <p>Reviews you have written for items you bought on ReWear.</p>
                </div>

                {message && <p className="review-success">{message}</p>}
                {error && <p className="review-error">{error}</p>}

                {loading && <p className="review-muted">Loading your reviews...</p>}

                {!loading && !error && reviews.length === 0 && (
                    <div className="review-panel review-empty">
                        <h2>No reviews yet</h2>
                        <p>Once an order is completed, you can review it from the order page.</p>
                        <Link to="/my-orders" className="review-button">
                            Go to my orders
                        </Link>
                    </div>
                )}

                <div className="review-grid">
                    {reviews.map((review) => (
                        <ReviewCard
                            key={review._id}
                            review={review}
                            showProduct
                            onDelete={handleDelete}
                        />
                    ))}
                </div>
            </div>
        </main>
    );
}

export default MyReviews;
