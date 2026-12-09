import { useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import ProductForm from "../components/ProductForm";
import "../styles/products.css";

function CreateProduct() {
    const [createdProduct, setCreatedProduct] = useState(null);

    const handleCreate = async (details) => {
        const response = await api.post("/products", details);
        setCreatedProduct(response.data);
    };

    return (
        <main className="rw-products">
            <div className="rw-products__container">
                <header className="rw-products__header">
                    <div>
                        <h1>Sell an item</h1>
                        <p>Give your pre-loved fashion a new home.</p>
                    </div>

                    <Link
                        to="/products"
                        className="rw-products__button rw-products__button--outline"
                    >
                        Back to Listings
                    </Link>
                </header>

                {createdProduct ? (
                    <div className="rw-products__message">
                        <p role="status">
                            Your listing was created successfully!
                        </p>

                        <div className="rw-products__links">
                            <Link
                                to={`/products/${createdProduct._id}`}
                                className="rw-products__button"
                            >
                                View Listing
                            </Link>

                            <button
                                type="button"
                                className="rw-products__button rw-products__button--outline"
                                onClick={() => setCreatedProduct(null)}
                            >
                                Create Another Listing
                            </button>
                        </div>
                    </div>
                ) : (
                    <ProductForm
                        onSubmit={handleCreate}
                        submitLabel="Create Listing"
                    />
                )}
            </div>
        </main>
    );
}

export default CreateProduct;