
const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema(
    {
        product: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Product",
            required: [true, "Product is required"]
        },
        buyer: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: [true, "Buyer is required"]
        },
        seller: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: [true, "Seller is required"]
        },
        totalPrice: {
            type: Number,
            required: [true, "Total price is required"],
            min: [0, "Total price cannot be negative"]
        },
        shippingAddress: {
            type: String,
            required: [true, "Shipping address is required"],
            trim: true,
            minlength: [10, "Shipping address must be at least 10 characters"],
            maxlength: [300, "Shipping address must be at most 300 characters"]
        },
        phone: {
            type: String,
            required: [true, "Phone number is required"],
            trim: true,
            match: [/^\+?[0-9]{10,15}$/, "Please enter a valid phone number"]
        },
        paymentMethod: {
            type: String,
            enum: ["Cash on Delivery"],
            default: "Cash on Delivery"
        },
        status: {
            type: String,
            enum: ["Pending", "Confirmed", "Completed", "Cancelled"],
            default: "Pending"
        }
    },
    {
        timestamps: true
    }
);

// Speed up "my purchases" and "my sales" lists (newest first)
orderSchema.index({ buyer: 1, createdAt: -1 });
orderSchema.index({ seller: 1, createdAt: -1 });

module.exports = mongoose.model("Order", orderSchema);