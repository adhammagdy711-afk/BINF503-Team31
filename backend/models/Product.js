const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: [true, "Title is required"],
            trim: true,
            maxlength: [120, "Title cannot exceed 120 characters"]
        },

        description: {
            type: String,
            required: [true, "Description is required"],
            trim: true,
            maxlength: [5000, "Description cannot exceed 5000 characters"]
        },

        category: {
            type: String,
            required: [true, "Category is required"],
            enum: ["Clothing", "Shoes", "Bags", "Accessories"]
        },

        size: {
            type: String,
            trim: true,
            maxlength: 50
        },

        brand: {
            type: String,
            trim: true,
            maxlength: 100
        },

        condition: {
            type: String,
            required: [true, "Condition is required"],
            enum: ["Like New", "Very Good", "Good", "Fair"]
        },

        price: {
            type: Number,
            required: [true, "Price is required"],
            validate: {
                validator: (value) => Number.isFinite(value) && value > 0,
                message: "Price must be greater than zero"
            }
        },

        imageUrl: {
            type: String,
            trim: true,
            default: "",
            validate: {
                validator: function (value) {
                    if (!value) return true;

                    try {
                        const url = new URL(value);
                        return ["http:", "https:"].includes(url.protocol);
                    } catch {
                        return false;
                    }
                },
                message: "Image URL must be a valid HTTP or HTTPS URL"
            }
        },

        seller: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        status: {
            type: String,
            enum: ["Available", "Reserved", "Sold"],
            default: "Available"
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Product", productSchema);