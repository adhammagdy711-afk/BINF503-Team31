const mongoose = require("mongoose");
const Review = require("../models/Review");

// ---------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------

// Order (UC3) and Product (UC2) are owned by teammates.
// We look them up through mongoose instead of require()-ing the files,
// so this file still loads before their branches are merged.
// Returns null if that model has not been registered yet.
const getModel = (name) => mongoose.models[name] || null;

const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

// Only these user fields are ever shown publicly (never email or password)
const PUBLIC_USER_FIELDS = "name";
const PUBLIC_PRODUCT_FIELDS = "title imageUrl price";

// Adds reviewer / seller / product details to a query.
// Product is only added if the UC2 Product model exists.
const addDetails = (query, { withSeller = false, withProduct = false } = {}) => {
    query.populate("reviewer", PUBLIC_USER_FIELDS);

    if (withSeller) {
        query.populate("seller", PUBLIC_USER_FIELDS);
    }

    if (withProduct && getModel("Product")) {
        query.populate("product", PUBLIC_PRODUCT_FIELDS);
    }

    return query;
};

// Checks rating and comment. Returns an error message, or null if valid.
const validateReviewInput = (rating, comment) => {
    const ratingNumber = Number(rating);

    if (
        rating === undefined ||
        rating === null ||
        rating === "" ||
        !Number.isInteger(ratingNumber) ||
        ratingNumber < 1 ||
        ratingNumber > 5
    ) {
        return "Rating must be a whole number between 1 and 5";
    }

    if (typeof comment !== "string" || comment.trim().length === 0) {
        return "Please write a comment";
    }

    if (comment.trim().length > 500) {
        return "Comment must be at most 500 characters";
    }

    return null;
};

// Calculates the average rating and number of reviews from MongoDB.
// filter is e.g. { product: someId } or { seller: someId }
const getRatingSummary = async (filter) => {
    const result = await Review.aggregate([
        { $match: filter },
        {
            $group: {
                _id: null,
                averageRating: { $avg: "$rating" },
                totalReviews: { $sum: 1 }
            }
        }
    ]);

    if (result.length === 0) {
        return { averageRating: 0, totalReviews: 0 };
    }

    return {
        averageRating: Math.round(result[0].averageRating * 10) / 10, // e.g. 4.3
        totalReviews: result[0].totalReviews
    };
};

// ---------------------------------------------------------------
// POST /api/reviews  (protected)
// Body: { orderId, rating, comment }
// ---------------------------------------------------------------
const createReview = async (req, res) => {
    try {
        const { orderId, rating, comment } = req.body;

        if (!orderId || !isValidId(orderId)) {
            return res.status(400).json({ message: "A valid order ID is required" });
        }

        const inputError = validateReviewInput(rating, comment);
        if (inputError) {
            return res.status(400).json({ message: inputError });
        }

        const Order = getModel("Order");
        if (!Order) {
            return res.status(503).json({ message: "Orders are not available yet" });
        }

        // Everything about the purchase comes from the real Order document,
        // NOT from what the user sent us.
        const order = await Order.findById(orderId).select("product buyer seller status");

        if (!order) {
            return res.status(404).json({ message: "Order not found" });
        }

        if (!order.buyer.equals(req.user._id)) {
            return res.status(403).json({ message: "You can only review your own purchases" });
        }

        if (order.status !== "Completed") {
            return res.status(400).json({ message: "You can only review completed orders" });
        }

        if (order.seller.equals(req.user._id)) {
            return res.status(400).json({ message: "You cannot review your own product" });
        }

        const alreadyReviewed = await Review.exists({ order: order._id });
        if (alreadyReviewed) {
            return res.status(400).json({ message: "You have already reviewed this order" });
        }

        const review = await Review.create({
            product: order.product,
            order: order._id,
            reviewer: req.user._id,
            seller: order.seller,
            rating: Number(rating),
            comment: comment.trim()
        });

        await review.populate("reviewer", PUBLIC_USER_FIELDS);

        res.status(201).json(review);
    } catch (error) {
        console.error("CREATE REVIEW ERROR:", error.message);

        // Unique index on "order" caught a double submit
        if (error.code === 11000) {
            return res.status(400).json({ message: "You have already reviewed this order" });
        }

        if (error.name === "ValidationError") {
            return res.status(400).json({ message: Object.values(error.errors)[0].message });
        }

        res.status(500).json({ message: "Could not create the review" });
    }
};

// ---------------------------------------------------------------
// GET /api/reviews/product/:productId  (public)
// ---------------------------------------------------------------
const getProductReviews = async (req, res) => {
    try {
        const { productId } = req.params;

        if (!isValidId(productId)) {
            return res.status(400).json({ message: "Invalid product ID" });
        }

        const productObjectId = new mongoose.Types.ObjectId(productId);

        const [reviews, summary] = await Promise.all([
            addDetails(
                Review.find({ product: productObjectId })
                    .select("-order")
                    .sort({ createdAt: -1 })
            ),
            getRatingSummary({ product: productObjectId })
        ]);

        res.status(200).json({ ...summary, reviews });
    } catch (error) {
        console.error("GET PRODUCT REVIEWS ERROR:", error.message);
        res.status(500).json({ message: "Could not load reviews" });
    }
};

// ---------------------------------------------------------------
// GET /api/reviews/seller/:sellerId  (public)
// ---------------------------------------------------------------
const getSellerReviews = async (req, res) => {
    try {
        const { sellerId } = req.params;

        if (!isValidId(sellerId)) {
            return res.status(400).json({ message: "Invalid seller ID" });
        }

        const sellerObjectId = new mongoose.Types.ObjectId(sellerId);

        const [reviews, summary] = await Promise.all([
            addDetails(
                Review.find({ seller: sellerObjectId })
                    .select("-order")
                    .sort({ createdAt: -1 }),
                { withProduct: true }
            ),
            getRatingSummary({ seller: sellerObjectId })
        ]);

        res.status(200).json({ ...summary, reviews });
    } catch (error) {
        console.error("GET SELLER REVIEWS ERROR:", error.message);
        res.status(500).json({ message: "Could not load reviews" });
    }
};

// ---------------------------------------------------------------
// GET /api/reviews/mine  (protected)
// ---------------------------------------------------------------
const getMyReviews = async (req, res) => {
    try {
        const reviews = await addDetails(
            Review.find({ reviewer: req.user._id }).sort({ createdAt: -1 }),
            { withSeller: true, withProduct: true }
        );

        res.status(200).json(reviews);
    } catch (error) {
        console.error("GET MY REVIEWS ERROR:", error.message);
        res.status(500).json({ message: "Could not load your reviews" });
    }
};

// ---------------------------------------------------------------
// GET /api/reviews/:id  (public)
// ---------------------------------------------------------------
const getReviewById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!isValidId(id)) {
            return res.status(400).json({ message: "Invalid review ID" });
        }

        const review = await addDetails(
            Review.findById(id).select("-order"),
            { withSeller: true, withProduct: true }
        );

        if (!review) {
            return res.status(404).json({ message: "Review not found" });
        }

        res.status(200).json(review);
    } catch (error) {
        console.error("GET REVIEW ERROR:", error.message);
        res.status(500).json({ message: "Could not load the review" });
    }
};

// ---------------------------------------------------------------
// PUT /api/reviews/:id  (protected, owner only)
// Body: { rating, comment }
// ---------------------------------------------------------------
const updateReview = async (req, res) => {
    try {
        const { id } = req.params;
        const { rating, comment } = req.body;

        if (!isValidId(id)) {
            return res.status(400).json({ message: "Invalid review ID" });
        }

        const inputError = validateReviewInput(rating, comment);
        if (inputError) {
            return res.status(400).json({ message: inputError });
        }

        const review = await Review.findById(id);

        if (!review) {
            return res.status(404).json({ message: "Review not found" });
        }

        if (!review.reviewer.equals(req.user._id)) {
            return res.status(403).json({ message: "You can only edit your own reviews" });
        }

        // Only rating and comment can change. Product, seller, order stay the same.
        review.rating = Number(rating);
        review.comment = comment.trim();
        await review.save();

        await review.populate("reviewer", PUBLIC_USER_FIELDS);

        res.status(200).json(review);
    } catch (error) {
        console.error("UPDATE REVIEW ERROR:", error.message);

        if (error.name === "ValidationError") {
            return res.status(400).json({ message: Object.values(error.errors)[0].message });
        }

        res.status(500).json({ message: "Could not update the review" });
    }
};

// ---------------------------------------------------------------
// DELETE /api/reviews/:id  (protected, owner only)
// ---------------------------------------------------------------
const deleteReview = async (req, res) => {
    try {
        const { id } = req.params;

        if (!isValidId(id)) {
            return res.status(400).json({ message: "Invalid review ID" });
        }

        const review = await Review.findById(id);

        if (!review) {
            return res.status(404).json({ message: "Review not found" });
        }

        if (!review.reviewer.equals(req.user._id)) {
            return res.status(403).json({ message: "You can only delete your own reviews" });
        }

        await review.deleteOne();

        res.status(200).json({ message: "Review deleted" });
    } catch (error) {
        console.error("DELETE REVIEW ERROR:", error.message);
        res.status(500).json({ message: "Could not delete the review" });
    }
};

module.exports = {
    createReview,
    getProductReviews,
    getSellerReviews,
    getMyReviews,
    getReviewById,
    updateReview,
    deleteReview
};
