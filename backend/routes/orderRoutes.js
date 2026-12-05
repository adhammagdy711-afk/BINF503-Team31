
const express = require("express");

const {
    createOrder,
    getMyOrders,
    getMySales,
    getOrderById,
    updateOrderStatus,
    deleteOrder
} = require("../controllers/orderController");

const protect = require("../middleware/authMiddleware");

const router = express.Router();

// Every order route needs a logged-in user
router.use(protect);

// Create an order
router.post("/", createOrder);

// Static routes FIRST (otherwise "my-orders" would be treated as an :id)
router.get("/my-orders", getMyOrders);
router.get("/my-sales", getMySales);

// Parameterized routes AFTER
router.get("/:id", getOrderById);
router.put("/:id/status", updateOrderStatus);
router.delete("/:id", deleteOrder);

module.exports = router;