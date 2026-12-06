
import { Link } from "react-router-dom";

const formatPrice = (price) => `${Number(price || 0).toLocaleString()} EGP`;

const formatDate = (date) =>
    new Date(date).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric"
    });

// Shows one order in a list.
// role = "buyer"  → used on My Orders (shows the seller)
// role = "seller" → used on My Sales  (shows the buyer)
function OrderCard({ order, role }) {
    const product = order.product;
    const otherPerson = role === "buyer" ? order.seller : order.buyer;
    const otherLabel = role === "buyer" ? "Seller" : "Buyer";

    return (
        <Link to={`/orders/${order._id}`} className="order-card">
            {product?.imageUrl ? (
                <img src={product.imageUrl} alt={product.title} />
            ) : (
                <div className="order-image-placeholder">👕</div>
            )}

            <div className="order-card-info">
                <h3>{product?.title || "Item no longer listed"}</h3>
                <p>
                    {otherLabel}: {otherPerson?.name || "Unknown user"}
                </p>
                <p>Ordered on {formatDate(order.createdAt)}</p>
            </div>

            <div className="order-card-side">
                <span className={`order-status ${order.status.toLowerCase()}`}>
                    {order.status}
                </span>
                <strong>{formatPrice(order.totalPrice)}</strong>
                <span className="order-card-link">View details →</span>
            </div>
        </Link>
    );
}

export default OrderCard;