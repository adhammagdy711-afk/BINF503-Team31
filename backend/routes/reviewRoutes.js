const express = require("express");

const {
    createReview,
    getProductReviews,
    getSellerReviews,
    getMyReviews,
    getReviewById,
    updateReview,
    deleteReview
} = require("../controllers/reviewController");

const protect = require("../middleware/authMiddleware");

const router = express.Router();

// Create a review (must be logged in)
router.post("/", protect, createReview);

// Static routes FIRST (otherwise "mine" would be treated as an :id)
router.get("/mine", protect, getMyReviews);
router.get("/product/:productId", getProductReviews);
router.get("/seller/:sellerId", getSellerReviews);

// Parameterized routes AFTER
router.get("/:id", getReviewById);
router.put("/:id", protect, updateReview);
router.delete("/:id", protect, deleteReview);

module.exports = router;
