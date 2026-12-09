import { useState } from "react";

function ProductForm({
    initialValues = {},
    onSubmit,
    submitLabel = "Save Listing"
}) {
    const [values, setValues] = useState({
        title: initialValues.title ?? "",
        description: initialValues.description ?? "",
        category: initialValues.category ?? "",
        size: initialValues.size ?? "",
        brand: initialValues.brand ?? "",
        condition: initialValues.condition ?? "",
        price: initialValues.price ?? "",
        imageUrl: initialValues.imageUrl ?? ""
    });

    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    const handleChange = (event) => {
        const { name, value } = event.target;

        setValues((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (saving) return;

        setError("");

        const details = {
            title: values.title.trim(),
            description: values.description.trim(),
            category: values.category,
            size: values.size.trim(),
            brand: values.brand.trim(),
            condition: values.condition,
            price: Number(values.price),
            imageUrl: values.imageUrl.trim()
        };

        if (!details.title || !details.description) {
            setError("Title and description cannot be blank.");
            return;
        }

        if (!Number.isFinite(details.price) || details.price <= 0) {
            setError("Price must be greater than zero.");
            return;
        }

        if (details.imageUrl) {
            try {
                const url = new URL(details.imageUrl);

                if (!["http:", "https:"].includes(url.protocol)) {
                    throw new Error("Invalid image URL");
                }
            } catch {
                setError("Image URL must start with http:// or https://.");
                return;
            }
        }

        setSaving(true);

        try {
            await onSubmit(details);
        } catch (err) {
            setError(
                err.response?.status === 401
                    ? "Your session has expired. Please log in again."
                    : err.response?.data?.message ||
                      "Unable to save your listing. Please try again."
            );
        } finally {
            setSaving(false);
        }
    };

    const inputs = [
        {
            name: "title",
            label: "Title",
            type: "text",
            required: true,
            maxLength: 120
        },
        {
            name: "size",
            label: "Size (optional)",
            type: "text",
            maxLength: 50
        },
        {
            name: "brand",
            label: "Brand (optional)",
            type: "text",
            maxLength: 100
        },
        {
            name: "price",
            label: "Price (EGP)",
            type: "number",
            required: true,
            min: "0.01",
            step: "0.01"
        },
        {
            name: "imageUrl",
            label: "Image URL (optional)",
            type: "url"
        }
    ];

    return (
        <form
            className="rw-product-form"
            onSubmit={handleSubmit}
            aria-busy={saving}
        >
            {error && (
                <div className="rw-products__message" role="alert">
                    {error}
                </div>
            )}

            <fieldset disabled={saving}>
                <legend>Listing details</legend>

                {inputs.map(({ name, label, ...attributes }) => (
                    <div className="rw-product-form__field" key={name}>
                        <label htmlFor={`rw-${name}`}>{label}</label>

                        <input
                            {...attributes}
                            id={`rw-${name}`}
                            name={name}
                            value={values[name]}
                            onChange={handleChange}
                        />
                    </div>
                ))}

                <div className="rw-product-form__field">
                    <label htmlFor="rw-description">Description</label>
                    <textarea
                        id="rw-description"
                        name="description"
                        value={values.description}
                        onChange={handleChange}
                        required
                        maxLength={5000}
                        rows={5}
                    />
                </div>

                <div className="rw-product-form__field">
                    <label htmlFor="rw-form-category">Category</label>
                    <select
                        id="rw-form-category"
                        name="category"
                        value={values.category}
                        onChange={handleChange}
                        required
                    >
                        <option value="">Select a category</option>
                        {["Clothing", "Shoes", "Bags", "Accessories"].map(
                            (category) => (
                                <option key={category} value={category}>
                                    {category}
                                </option>
                            )
                        )}
                    </select>
                </div>

                <div className="rw-product-form__field">
                    <label htmlFor="rw-condition">Condition</label>
                    <select
                        id="rw-condition"
                        name="condition"
                        value={values.condition}
                        onChange={handleChange}
                        required
                    >
                        <option value="">Select a condition</option>
                        {["Like New", "Very Good", "Good", "Fair"].map(
                            (condition) => (
                                <option key={condition} value={condition}>
                                    {condition}
                                </option>
                            )
                        )}
                    </select>
                </div>

                <p>Required: title, description, category, condition and price.</p>

                <button
                    type="submit"
                    className="rw-products__button"
                    disabled={saving}
                >
                    {saving ? "Saving…" : submitLabel}
                </button>
            </fieldset>
        </form>
    );
}

export default ProductForm;