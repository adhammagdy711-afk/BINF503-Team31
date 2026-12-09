
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api from "../services/api";
import ReviewList from "../components/ReviewList";
import "../styles/products.css";

function ProductDetails() {
    const { id } = useParams();
    const [product, setProduct] = useState(null);
    const [currentUser, setCurrentUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [failedImage, setFailedImage] = useState(null);
    const [retry, setRetry] = useState(0);

    const token = localStorage.getItem("token");

    useEffect(() => {
        const controller = new AbortController();

        const loadProduct = async () => {
            setLoading(true);
            setError("");
            setProduct(null);

            try {
                const response = await api.get(`/products/${id}`, {
                    signal: controller.signal
                });

                if (!controller.signal.aborted) {
                    setProduct(response.data);
                }
            } catch (err) {
                if (!controller.signal.aborted) {
                    setError(
                        err.response?.data?.message ||
                        "Unable to load this listing."
                    );
                }
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        };

        loadProduct();

        return () => controller.abort();
    }, [id, retry]);

    useEffect(() => {
        const controller = new AbortController();

        setCurrentUser(null);

        if (!token) {
            return () => controller.abort();
        }

        const loadUser = async () => {
            try {
                const response = await api.get("/auth/me", {
                    signal: controller.signal
                });

                if (!controller.signal.aborted) {
                    setCurrentUser(response.data);
                }
            } catch {
                if (!controller.signal.aborted) {
                    setCurrentUser(null);
                }
            }
        };

        loadUser();

        return () => controller.abort();
    }, [token]);

    const sellerId = product?.seller?._id || product?.seller;
    const currentUserId = currentUser?._id || currentUser?.id;

    const isOwner = Boolean(
        currentUserId &&
        sellerId &&
        String(currentUserId) === String(sellerId)
    );

    return (
        <main className="rw-products">
            <div className="rw-products__container">

                <Link
                    to="/products"
                    className="rw-products__button rw-products__button--outline"
                >
                    Back to Listings
                </Link>

                {loading ? (
                    <p className="rw-products__message" role="status">
                        Loading listing...
                    </p>
                ) : error ? (
                    <div className="rw-products__message" role="alert">
                        <p>{error}</p>

                        <button
                            type="button"
                            className="rw-products__button"
                            onClick={() => setRetry((value) => value + 1)}
                        >
                            Try Again
                        </button>
                    </div>
                ) : product ? (
                    <>
                        <article className="rw-details">

                            <div className="rw-details__media">
                                {product.imageUrl &&
                                product.imageUrl !== failedImage ? (
                                    <img
                                        src={product.imageUrl}
                                        alt={product.title}
                                        onError={() =>
                                            setFailedImage(product.imageUrl)
                                        }
                                    />
                                ) : (
                                    <div className="rw-details__placeholder">
                                        No image available
                                    </div>
                                )}
                            </div>

                            <div className="rw-details__body">

                                <h1>{product.title}</h1>

                                <p className="rw-details__price">
                                    {new Intl.NumberFormat("en-EG", {
                                        style: "currency",
                                        currency: "EGP"
                                    }).format(product.price)}
                                </p>

                                <dl>
                                    <dt>Category</dt>
                                    <dd>{product.category}</dd>

                                    <dt>Condition</dt>
                                    <dd>{product.condition}</dd>

                                    <dt>Size</dt>
                                    <dd>{product.size || "Not specified"}</dd>

                                    <dt>Brand</dt>
                                    <dd>{product.brand || "Not specified"}</dd>

                                    <dt>Status</dt>
                                    <dd>{product.status}</dd>
                                </dl>

                                <h2>Description</h2>

                                <p className="rw-details__description">
                                    {product.description}
                                </p>

                                {/* UC3 - Purchase integration */}

                                <div style={{ marginTop: "24px" }}>

                                    {isOwner ? (
                                        <Link
                                            to={`/products/edit/${product._id}`}
                                            className="rw-products__button"
                                        >
                                            Edit My Listing
                                        </Link>
                                    ) : product.status !== "Available" ? (
                                        <button
                                            type="button"
                                            className="rw-products__button"
                                            disabled
                                        >
                                            {product.status === "Sold"
                                                ? "Sold Out"
                                                : "Currently Reserved"}
                                        </button>
                                    ) : !token ? (
                                        <Link
                                            to="/login"
                                            className="rw-products__button"
                                        >
                                            Login to Buy
                                        </Link>
                                    ) : currentUser && sellerId ? (
                                        <Link
                                            to={`/checkout/${product._id}`}
                                            className="rw-products__button"
                                        >
                                            Buy Now
                                        </Link>
                                    ) : (
                                        <p>
                                            Unable to verify purchase access yet.
                                        </p>
                                    )}

                                </div>

                            </div>
                        </article>

                        {/* UC4 - Reviews integration */}

                        <div style={{ marginTop: "32px" }}>
                            <ReviewList
                                key={product._id}
                                productId={product._id}
                                title="Customer Reviews"
                            />
                        </div>
                    </>
                ) : null}

            </div>
        </main>
    );
}

export default ProductDetails;
