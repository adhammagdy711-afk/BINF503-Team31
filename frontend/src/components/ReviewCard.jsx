import { Link } from "react-router-dom";
import StarRating from "./StarRating";

const formatDate = (date) =>
    new Date(date).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric"
    });

// Shows one review.
// - showProduct: also show which item was reviewed (used on My Reviews)
// - onDelete: if given, Edit and Delete buttons are shown (only for the owner)
function ReviewCard({ review, showProduct = false, onDelete }) {
    const reviewerName = review.reviewer?.name || "ReWear user";
    const wasEdited =
        new Date(review.updatedAt).getTime() - new Date(review.createdAt).getTime() > 1000;

    // product is an object once UC2's Product model exists, otherwise just an ID
    const productTitle =
        typeof review.product === "object" && review.product?.title
            ? review.product.title
            : null;

    return (
        <article className="review-card">
            <header className="review-card-header">
                <div className="review-avatar">
                    {reviewerName.charAt(0).toUpperCase()}
                </div>

                <div className="review-card-meta">
                    <strong>{reviewerName}</strong>
                    <span>
                        {formatDate(review.createdAt)}
                        {wasEdited && " · edited"}
                    </span>
                </div>

                <StarRating value={review.rating} size="small" />
            </header>

            {showProduct && (
                <p className="review-card-product">
                    Item: <strong>{productTitle || "Listed item"}</strong>
                    {review.seller?.name && <> · Seller: {review.seller.name}</>}
                </p>
            )}

            <p className="review-card-comment">{review.comment}</p>

            {onDelete && (
                <div className="review-card-actions">
                    <Link
                        to={`/reviews/edit/${review._id}`}
                        className="review-button secondary"
                    >
                        Edit
                    </Link>
                    <button
                        type="button"
                        className="review-button danger"
                        onClick={() => onDelete(review._id)}
                    >
                        Delete
                    </button>
                </div>
            )}
        </article>
    );
}

export default ReviewCard;
