import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import ProductCard from "../components/ProductCard";
import "../styles/products.css";

function MyListings() {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState("");
    const [actionError, setActionError] = useState("");
    const [success, setSuccess] = useState("");
    const [deletingId, setDeletingId] = useState(null);
    const [retry, setRetry] = useState(0);

    useEffect(() => {
        const controller = new AbortController();

        const loadListings = async () => {
            setLoading(true);
            setLoadError("");

            try {
                const response = await api.get("/products/mine", {
                    signal: controller.signal
                });

                if (!Array.isArray(response.data)) {
                    throw new Error("Unexpected listings response");
                }

                if (!controller.signal.aborted) {
                    setProducts(response.data);
                }
            } catch (err) {
                if (!controller.signal.aborted) {
                    setLoadError(
                        err.response?.status === 401
                            ? "Your session has expired. Please log in again."
                            : err.response?.data?.message ||
                              "Unable to load your listings."
                    );
                }
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        };

        loadListings();

        return () => controller.abort();
    }, [retry]);

    const handleDelete = async (product) => {
        if (deletingId) return;

        const confirmed = window.confirm(
            `Delete "${product.title}"? This cannot be undone.`
        );

        if (!confirmed) return;

        setDeletingId(product._id);
        setActionError("");
        setSuccess("");

        try {
            await api.delete(`/products/${product._id}`);

            setProducts((previous) =>
                previous.filter((item) => item._id !== product._id)
            );

            setSuccess("Listing deleted successfully.");
        } catch (err) {
            setActionError(
                err.response?.status === 401
                    ? "Your session has expired. Please log in again."
                    : err.response?.data?.message ||
                      "Unable to delete this listing."
            );
        } finally {
            setDeletingId(null);
        }
    };

    return (
        <main className="rw-products">
            <div className="rw-products__container">
                <header className="rw-products__header">
                    <div>
                        <h1>My listings</h1>
                        <p>View and manage the items you are selling.</p>
                    </div>

                    <div className="rw-products__links">
                        <Link
                            to="/products"
                            className="rw-products__button rw-products__button--outline"
                        >
                            Browse Listings
                        </Link>

                        <Link
                            to="/products/create"
                            className="rw-products__button"
                        >
                            Sell an Item
                        </Link>
                    </div>
                </header>

                {success && (
                    <p className="rw-products__message" role="status">
                        {success}
                    </p>
                )}

                {actionError && (
                    <div className="rw-products__message" role="alert">
                        <p>{actionError}</p>
                        <Link to="/login">Go to Login</Link>
                    </div>
                )}

                {loading ? (
                    <p className="rw-products__message" role="status">
                        Loading your listings…
                    </p>
                ) : loadError ? (
                    <div className="rw-products__message" role="alert">
                        <p>{loadError}</p>

                        <div className="rw-products__links">
                            <button
                                type="button"
                                className="rw-products__button"
                                onClick={() => setRetry((value) => value + 1)}
                            >
                                Try Again
                            </button>

                            <Link
                                to="/login"
                                className="rw-products__button rw-products__button--outline"
                            >
                                Go to Login
                            </Link>
                        </div>
                    </div>
                ) : products.length === 0 ? (
                    <p className="rw-products__message" role="status">
                        You have no listings yet. Select Sell an Item
                        to create your first listing.
                    </p>
                ) : (
                    <div className="rw-products__grid">
                        {products.map((product) => (
                            <ProductCard
                                key={product._id}
                                product={product}
                            >
                                <Link
                                    to={`/products/edit/${product._id}`}
                                    className="rw-products__button rw-products__button--outline"
                                >
                                    Edit
                                </Link>

                                <button
                                    type="button"
                                    className="rw-products__button"
                                    disabled={
                                        deletingId !== null ||
                                        product.status !== "Available"
                                    }
                                    onClick={() => handleDelete(product)}
                                >
                                    {deletingId === product._id
                                        ? "Deleting…"
                                        : "Delete"}
                                </button>

                                {product.status !== "Available" && (
                                    <p>
                                        Reserved or sold listings cannot
                                        be deleted.
                                    </p>
                                )}
                            </ProductCard>
                        ))}
                    </div>
                )}
            </div>
        </main>
    );
}

export default MyListings;