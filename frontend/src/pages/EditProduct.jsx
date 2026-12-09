import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api from "../services/api";
import ProductForm from "../components/ProductForm";
import "../styles/products.css";

function EditProduct() {
    const { id } = useParams();

    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [saved, setSaved] = useState(false);
    const [retry, setRetry] = useState(0);

    useEffect(() => {
        const controller = new AbortController();

        const loadProduct = async () => {
            setLoading(true);
            setError("");
            setProduct(null);
            setSaved(false);

            try {
                // Only load listings owned by the logged-in user.
                const response = await api.get("/products/mine", {
                    signal: controller.signal
                });

                if (!Array.isArray(response.data)) {
                    throw new Error("Unexpected listings response");
                }

                const ownedProduct = response.data.find(
                    (item) => item._id === id
                );

                if (!controller.signal.aborted) {
                    if (ownedProduct) {
                        setProduct(ownedProduct);
                    } else {
                        setError(
                            "Listing not found, or you do not own it."
                        );
                    }
                }
            } catch (err) {
                if (!controller.signal.aborted) {
                    setError(
                        err.response?.status === 401
                            ? "Your session has expired. Please log in again."
                            : err.response?.data?.message ||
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

    const handleUpdate = async (details) => {
        const response = await api.put(`/products/${id}`, details);

        setProduct(response.data);
        setSaved(true);
    };

    return (
        <main className="rw-products">
            <div className="rw-products__container">
                <header className="rw-products__header">
                    <div>
                        <h1>Edit your listing</h1>
                        <p>Update your item's details.</p>
                    </div>

                    <Link
                        to="/my-listings"
                        className="rw-products__button rw-products__button--outline"
                    >
                        Back to My Listings
                    </Link>
                </header>

                {loading ? (
                    <p className="rw-products__message" role="status">
                        Loading your listing…
                    </p>
                ) : error ? (
                    <div className="rw-products__message" role="alert">
                        <p>{error}</p>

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
                ) : saved ? (
                    <div className="rw-products__message">
                        <p role="status">
                            Your listing was updated successfully!
                        </p>

                        <div className="rw-products__links">
                            <Link
                                to={`/products/${id}`}
                                className="rw-products__button"
                            >
                                View Listing
                            </Link>

                            <button
                                type="button"
                                className="rw-products__button rw-products__button--outline"
                                onClick={() => setSaved(false)}
                            >
                                Edit Again
                            </button>
                        </div>
                    </div>
                ) : product ? (
                    <ProductForm
                        key={product._id}
                        initialValues={product}
                        onSubmit={handleUpdate}
                        submitLabel="Save Changes"
                    />
                ) : null}
            </div>
        </main>
    );
}

export default EditProduct;