
import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";

import api from "../services/api";
import "../styles/orders.css";

const formatPrice = (price) => `${Number(price || 0).toLocaleString()} EGP`;

const formatDate = (date) =>
    new Date(date).toLocaleString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
    });

// Where UC4's "leave a review" page lives (agree this path with UC4)
const reviewPath = (orderId) => `/reviews/create/${orderId}`;
const STEPS = ["Pending", "Confirmed", "Completed"];

function OrderDetails() {
    const { id } = useParams();
    const navigate = useNavigate();
    const location = useLocation();

    const [order, setOrder] = useState(null);
    const [currentUserId, setCurrentUserId] = useState(null);

    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState(
        location.state?.justOrdered
            ? "Your order has been placed! The seller will contact you to arrange delivery."
            : ""
    );

    // Load the order and the logged-in user
    useEffect(() => {
        const loadOrder = async () => {
            try {
                const [orderResponse, userResponse] = await Promise.all([
                    api.get(`/orders/${id}`),
                    api.get("/auth/me")
                ]);

                setOrder(orderResponse.data);
                setCurrentUserId(userResponse.data._id);
            } catch (err) {
                setError(err.response?.data?.message || "Could not load this order.");
            } finally {
                setLoading(false);
            }
        };

        loadOrder();
    }, [id]);

    // Cancel, confirm or complete the order
    const changeStatus = async (newStatus, question) => {
        if (!window.confirm(question)) {
            return;
        }

        setActionLoading(true);
        setError("");
        setSuccess("");

        try {
            const response = await api.put(`/orders/${id}/status`, { status: newStatus });
            setOrder(response.data);
            setSuccess(`Order marked as ${newStatus}.`);
        } catch (err) {
            setError(err.response?.data?.message || "Could not update the order.");
        } finally {
            setActionLoading(false);
        }
    };

    // Remove a cancelled order from my history
    const deleteOrder = async () => {
        if (!window.confirm("Remove this cancelled order from your history?")) {
            return;
        }

        setActionLoading(true);
        setError("");

        try {
            await api.delete(`/orders/${id}`);
            navigate("/my-orders");
        } catch (err) {
            setError(err.response?.data?.message || "Could not delete the order.");
            setActionLoading(false);
        }
    };

    // ---------- What the page shows ----------

    if (loading) {
        return (
            <main className="orders-page">
                <p className="orders-loading">Loading order...</p>
            </main>
        );
    }

    if (!order) {
        return (
            <main className="orders-page">
                <div className="orders-container orders-empty">
                    <h2>Order not available</h2>
                    <p>{error || "This order does not exist."}</p>
                    <Link to="/my-orders" className="order-button secondary">
                        Back to my orders
                    </Link>
                </div>
            </main>
        );
    }

    const isBuyer = order.buyer?._id === currentUserId;
    const isSeller = order.seller?._id === currentUserId;
    const product = order.product;
    const currentStep = STEPS.indexOf(order.status);

    return (
        <main className="orders-page">
            <div className="orders-container">

                <Link
                    to={isSeller ? "/my-sales" : "/my-orders"}
                    className="orders-back-link"
                >
                    ← Back to {isSeller ? "my sales" : "my orders"}
                </Link>

                <header className="orders-header order-details-header">
                    <div>
                        <h1>Order details</h1>
                        <p>Order #{order._id.slice(-8).toUpperCase()} · placed {formatDate(order.createdAt)}</p>
                    </div>
                    <span className={`order-status ${order.status.toLowerCase()}`}>
                        {order.status}
                    </span>
                </header>

                {success && <div className="order-message success">{success}</div>}
                {error && <div className="order-message error">{error}</div>}

                {/* Progress tracker */}
                <section className="order-panel order-tracker-panel">
                    {order.status === "Cancelled" ? (
                        <p className="order-cancelled-note">
                            This order was cancelled. The item is available for other buyers again.
                        </p>
                    ) : (
                        <ol className="order-tracker">
                            {STEPS.map((step, index) => (
                                <li key={step} className={index <= currentStep ? "done" : ""}>
                                    <span className="order-tracker-dot">
                                        {index <= currentStep ? "✓" : index + 1}
                                    </span>
                                    {step}
                                </li>
                            ))}
                        </ol>
                    )}
                </section>

                <div className="order-details-grid">

                    {/* Item */}
                    <section className="order-panel">
                        <h2>Item</h2>
                        <div className="order-product">
                            {product?.imageUrl ? (
                                <img src={product.imageUrl} alt={product.title} />
                            ) : (
                                <div className="order-image-placeholder">👕</div>
                            )}
                            <div>
                                <h3>{product?.title || "Item no longer listed"}</h3>
                                <p className="order-product-meta">
                                    {[product?.brand, product?.size, product?.condition]
                                        .filter(Boolean)
                                        .join(" · ")}
                                </p>
                                <p className="order-price">{formatPrice(order.totalPrice)}</p>
                            </div>
                        </div>

                        <div className="order-summary-rows">
                            <div className="order-summary-row">
                                <span>Payment method</span>
                                <span>{order.paymentMethod}</span>
                            </div>
                            <div className="order-summary-row total">
                                <span>Total</span>
                                <span>{formatPrice(order.totalPrice)}</span>
                            </div>
                        </div>
                    </section>

                    {/* Delivery and people */}
                    <section className="order-panel">
                        <h2>Delivery</h2>
                        <dl className="order-info-list">
                            <dt>Shipping address</dt>
                            <dd>{order.shippingAddress}</dd>

                            <dt>Phone</dt>
                            <dd>{order.phone}</dd>

                            <dt>Buyer</dt>
                            <dd>
                                {order.buyer?.name || "Unknown user"}
                                {isBuyer && " (you)"}
                                {order.buyer?.email && <span>{order.buyer.email}</span>}
                            </dd>

                            <dt>Seller</dt>
                            <dd>
                                {order.seller?.name || "Unknown user"}
                                {isSeller && " (you)"}
                                {order.seller?.email && <span>{order.seller.email}</span>}
                            </dd>

                            <dt>Last updated</dt>
                            <dd>{formatDate(order.updatedAt)}</dd>
                        </dl>
                    </section>

                </div>

                {/* Buttons: only the ones allowed for this user and status */}
                <div className="order-actions">
                    {isBuyer && order.status === "Pending" && (
                        <button
                            type="button"
                            className="order-button danger"
                            disabled={actionLoading}
                            onClick={() =>
                                changeStatus("Cancelled", "Are you sure you want to cancel this order?")
                            }
                        >
                            Cancel order
                        </button>
                    )}

                    {isSeller && order.status === "Pending" && (
                        <button
                            type="button"
                            className="order-button"
                            disabled={actionLoading}
                            onClick={() =>
                                changeStatus("Confirmed", "Confirm this order and arrange delivery with the buyer?")
                            }
                        >
                            Confirm order
                        </button>
                    )}

                    {isSeller && order.status === "Confirmed" && (
                        <button
                            type="button"
                            className="order-button"
                            disabled={actionLoading}
                            onClick={() =>
                                changeStatus("Completed", "Has the buyer received the item and paid in cash?")
                            }
                        >
                            Mark as completed
                        </button>
                    )}

                    {isBuyer && order.status === "Completed" && (
                        <Link to={reviewPath(order._id)} className="order-button">
                            Leave a review
                        </Link>
                    )}

                    {isBuyer && order.status === "Cancelled" && (
                        <button
                            type="button"
                            className="order-button secondary"
                            disabled={actionLoading}
                            onClick={deleteOrder}
                        >
                            Remove from history
                        </button>
                    )}
                </div>

            </div>
        </main>
    );
}

export default OrderDetails;