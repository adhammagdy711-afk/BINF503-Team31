import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import ProductCard from "../components/ProductCard";
import "../styles/products.css";

function Products() {
    const [products, setProducts] = useState([]);
    const [category, setCategory] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [retry, setRetry] = useState(0);

    useEffect(() => {
        const controller = new AbortController();

        const loadProducts = async () => {
            setLoading(true);
            setError("");

            try {
                const response = await api.get("/products", {
                    params: category ? { category } : {},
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
                    setError(
                        err.response?.data?.message ||
                        "Unable to load listings. Please try again."
                    );
                }
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        };

        loadProducts();

        return () => controller.abort();
    }, [category, retry]);

    return (
        <main className="rw-products">
            <div className="rw-products__container">
                <header className="rw-products__header">
                    <div>
                        <h1>Find your next favourite</h1>
                        <p>
                            Give pre-loved fashion a new beginning.
                        </p>
                    </div>

                    <div className="rw-products__links">
                        <Link
                            to="/my-listings"
                            className="rw-products__button rw-products__button--outline"
                        >
                            My Listings
                        </Link>

                        <Link
                            to="/products/create"
                            className="rw-products__button"
                        >
                            Sell an Item
                        </Link>
                    </div>
                </header>

                <div className="rw-products__filter">
                    <label htmlFor="rw-category">
                        Filter by category
                    </label>

                    <select
                        id="rw-category"
                        value={category}
                        onChange={(event) =>
                            setCategory(event.target.value)
                        }
                    >
                        <option value="">All categories</option>
                        <option value="Clothing">Clothing</option>
                        <option value="Shoes">Shoes</option>
                        <option value="Bags">Bags</option>
                        <option value="Accessories">Accessories</option>
                    </select>
                </div>

                {loading ? (
                    <p className="rw-products__message" role="status">
                        Loading listings…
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
                ) : products.length === 0 ? (
                    <p className="rw-products__message" role="status">
                        No available listings found
                        {category ? ` in ${category}` : ""}.
                    </p>
                ) : (
                    <div className="rw-products__grid">
                        {products.map((product) => (
                            <ProductCard
                                key={product._id}
                                product={product}
                            />
                        ))}
                    </div>
                )}
            </div>
        </main>
    );
}

export default Products;