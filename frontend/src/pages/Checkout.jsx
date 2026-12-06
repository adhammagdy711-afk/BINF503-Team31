
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

import api from "../services/api";
import "../styles/orders.css";

const formatPrice = (price) => `${Number(price || 0).toLocaleString()} EGP`;

function Checkout() {
    const { productId } = useParams();
    const navigate = useNavigate();

    const [product, setProduct] = useState(null);
    const [currentUserId, setCurrentUserId] = useState(null);

    const [shippingAddress, setShippingAddress] = useState("");
    const [phone, setPhone] = useState("");

    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [loadError, setLoadError] = useState("");
    const [formError, setFormError] = useState("");

    // 1. Load the product and the logged-in user when the page opens
    useEffect(() => {
        const loadData = async () => {
            try {
                const [productResponse, userResponse] = await Promise.all([
                    api.get(`/products/${productId}`),
                    api.get("/auth/me")
                ]);

                // Accept either { ...product } or { product: {...} } from UC2's API
                setProduct(productResponse.data.product || productResponse.data);
                setCurrentUserId(userResponse.data._id);
            } catch (error) {
                if (error.response?.status === 401) {
                    localStorage.removeItem("token");
                    navigate("/login");
                    return;
                }

                setLoadError(
                    error.response?.data?.message || "Could not load this product."
                );
            } finally {
                setLoading(false);
            }
        };

        loadData();
    }, [productId, navigate]);

    // 2. Check the form before sending it
    const validateForm = () => {
        const cleanPhone = phone.replace(/[\s-]/g, "");

        if (shippingAddress.trim().length < 10) {
            return "Please enter your full address (at least 10 characters).";
        }
        if (!/^\+?[0-9]{10,15}$/.test(cleanPhone)) {
            return "Please enter a valid phone number, for example 01012345678.";
        }
        return "";
    };

    // 3. Send the order to the backend
    const handleSubmit = async (event) => {
        event.preventDefault();
        setFormError("");

        const validationMessage = validateForm();

        if (validationMessage) {
            setFormError(validationMessage);
            return;
        }

        setSubmitting(true);

        try {
            const response = await api.post("/orders", {
                productId,
                shippingAddress: shippingAddress.trim(),
                phone
            });

            navigate(`/orders/${response.data._id}`, {
                state: { justOrdered: true }
            });
        } catch (error) {
            setFormError(
                error.response?.data?.message || "Could not place your order. Please try again."
            );
        } finally {
            setSubmitting(false);
        }
    };

    // ---------- What the page shows ----------

    if (loading) {
        return (
            <main className="orders-page">
                <p className="orders-loading">Loading checkout...</p>
            </main>
        );
    }

    if (loadError || !product) {
        return (
            <main className="orders-page">
                <div className="orders-container orders-empty">
                    <h2>Item not found</h2>
                    <p>{loadError || "This item does not exist."}</p>
                    <Link to="/" className="order-button secondary">
                        Back to home
                    </Link>
                </div>
            </main>
        );
    }

    const sellerId = product.seller?._id || product.seller;
    const isOwnProduct = sellerId === currentUserId;
    const isAvailable = product.status === "Available";
    const canBuy = isAvailable && !isOwnProduct;

    return (
        <main className="orders-page">
            <div className="orders-container">

                <Link to={`/products/${productId}`} className="orders-back-link">
                    ← Back to item
                </Link>

                <header className="orders-header">
                    <h1>Checkout</h1>
                    <p>Confirm your delivery details. You pay in cash when the item arrives.</p>
                </header>

                <div className="checkout-grid">

                    {/* Left: order summary */}
                    <section className="order-panel">
                        <h2>Order summary</h2>

                        <div className="order-product">
                            {product.imageUrl ? (
                                <img src={product.imageUrl} alt={product.title} />
                            ) : (
                                <div className="order-image-placeholder">👕</div>
                            )}

                            <div>
                                <h3>{product.title}</h3>
                                <p className="order-product-meta">
                                    {[product.brand, product.size, product.condition]
                                        .filter(Boolean)
                                        .join(" · ")}
                                </p>
                                <p className="order-price">{formatPrice(product.price)}</p>
                            </div>
                        </div>

                        <div className="order-summary-rows">
                            <div className="order-summary-row">
                                <span>Item price</span>
                                <span>{formatPrice(product.price)}</span>
                            </div>
                            <div className="order-summary-row">
                                <span>Payment</span>
                                <span>Cash on Delivery</span>
                            </div>
                            <div className="order-summary-row total">
                                <span>Total</span>
                                <span>{formatPrice(product.price)}</span>
                            </div>
                        </div>
                    </section>

                    {/* Right: delivery form */}
                    <section className="order-panel">
                        <h2>Delivery details</h2>

                        {isOwnProduct && (
                            <div className="order-message info">
                                This is your own listing, so you cannot buy it.
                            </div>
                        )}

                        {!isOwnProduct && !isAvailable && (
                            <div className="order-message error">
                                Sorry, this item is {product.status?.toLowerCase()} and can no longer be bought.
                            </div>
                        )}

                        {formError && (
                            <div className="order-message error">{formError}</div>
                        )}

                        <form className="order-form" onSubmit={handleSubmit} noValidate>
                            <label htmlFor="shippingAddress">Shipping address</label>
                            <textarea
                                id="shippingAddress"
                                rows="3"
                                placeholder="Street, building, apartment, area, city"
                                value={shippingAddress}
                                onChange={(event) => setShippingAddress(event.target.value)}
                                disabled={!canBuy || submitting}
                                maxLength={300}
                            />
                            <p className="order-hint">Include building and apartment number.</p>

                            <label htmlFor="phone">Phone number</label>
                            <input
                                id="phone"
                                type="tel"
                                placeholder="01012345678"
                                value={phone}
                                onChange={(event) => setPhone(event.target.value)}
                                disabled={!canBuy || submitting}
                            />
                            <p className="order-hint">The seller will call this number to arrange delivery.</p>

                            <div className="order-payment-box">
                                <span>💵</span>
                                <div>
                                    <strong>Cash on Delivery</strong>
                                    <p>No online payment needed. Pay when you receive the item.</p>
                                </div>
                            </div>

                            <button
                                type="submit"
                                className="order-button"
                                disabled={!canBuy || submitting}
                            >
                                {submitting ? "Placing order..." : `Confirm order · ${formatPrice(product.price)}`}
                            </button>
                        </form>
                    </section>

                </div>
            </div>
        </main>
    );
}

export default Checkout;