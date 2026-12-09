import { useState } from "react";
import { Link } from "react-router-dom";
import "../styles/products.css";

function ProductCard({ product, children }) {
    const [failedImage, setFailedImage] = useState(null);

    const showImage =
        product.imageUrl && product.imageUrl !== failedImage;

    const price = new Intl.NumberFormat("en-EG", {
        style: "currency",
        currency: "EGP"
    }).format(product.price);

    return (
        <article className="rw-product-card">
            <Link
                to={`/products/${product._id}`}
                className="rw-product-card__image-link"
                aria-label={`View ${product.title}`}
            >
                {showImage ? (
                    <img
                        src={product.imageUrl}
                        alt={product.title}
                        className="rw-product-card__image"
                        loading="lazy"
                        onError={() => setFailedImage(product.imageUrl)}
                    />
                ) : (
                    <div className="rw-product-card__placeholder">
                        No image available
                    </div>
                )}
            </Link>

            <div className="rw-product-card__body">
                <p className="rw-product-card__category">
                    {product.category}
                </p>

                <h2 className="rw-product-card__title">
                    <Link to={`/products/${product._id}`}>
                        {product.title}
                    </Link>
                </h2>

                <p className="rw-product-card__meta">
                    {product.condition}
                    {product.size ? ` · Size ${product.size}` : ""}
                </p>

                <p className="rw-product-card__price">{price}</p>

                <span className="rw-product-card__status">
                    {product.status}
                </span>

                {children && (
                    <div className="rw-product-card__actions">
                        {children}
                    </div>
                )}
            </div>
        </article>
    );
}

export default ProductCard;