
const mongoose = require("mongoose");
const Order = require("../models/Order");
const Product = require("../models/Product"); // Shared model owned by UC2

// ---------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------

// A small error type that carries an HTTP status code.
// We "throw" it when a business rule is broken.
class AppError extends Error {
    constructor(statusCode, message) {
        super(message);
        this.statusCode = statusCode;
    }
}

// Turns any error into a clear JSON response.
const handleError = (res, error) => {
    if (error instanceof AppError) {
        return res.status(error.statusCode).json({ message: error.message });
    }

    if (error.name === "ValidationError") {
        const firstMessage = Object.values(error.errors)[0].message;
        return res.status(400).json({ message: firstMessage });
    }

    if (error.name === "CastError") {
        return res.status(400).json({ message: "Invalid ID format" });
    }

    console.error("Order error:", error);
    return res.status(500).json({ message: "Something went wrong. Please try again." });
};

const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

// Fields we show when we "populate" (fill in) related documents
const PRODUCT_FIELDS = "title price imageUrl status category size brand condition";
const USER_FIELDS = "name email";

// ---------------------------------------------------------------
// POST /api/orders  — Create an order (Cash on Delivery)
// ---------------------------------------------------------------
const createOrder = async (req, res) => {
    const session = await mongoose.startSession();

    try {
        const { productId } = req.body;
        const shippingAddress = (req.body.shippingAddress || "").trim();
        const phone = (req.body.phone || "").replace(/[\s-]/g, "");

        // 1. Validate the input
        if (!productId || !isValidId(productId)) {
            throw new AppError(400, "A valid product ID is required");
        }
        if (shippingAddress.length < 10) {
            throw new AppError(400, "Please enter a full shipping address (at least 10 characters)");
        }
        if (!/^\+?[0-9]{10,15}$/.test(phone)) {
            throw new AppError(400, "Please enter a valid phone number (10-15 digits)");
        }

        // 2. Read the product to give a clear error message
        const product = await Product.findById(productId);

        if (!product) {
            throw new AppError(404, "Product not found");
        }
        if (product.seller.equals(req.user._id)) {
            throw new AppError(400, "You cannot buy your own product");
        }
        if (product.status !== "Available") {
            throw new AppError(409, "This item is no longer available");
        }

        // 3. Reserve the product AND create the order together.
        //    Inside a transaction, either both succeed or neither does.
        let order;

        await session.withTransaction(async () => {
            // Atomic conditional update: only succeeds if the product
            // is STILL Available at this exact moment.
            const reservedProduct = await Product.findOneAndUpdate(
                {
                    _id: productId,
                    status: "Available",
                    seller: { $ne: req.user._id }
                },
                { $set: { status: "Reserved" } },
                { returnDocument: "after", session }
            );

            if (!reservedProduct) {
                throw new AppError(409, "Sorry, someone else just bought this item");
            }

            // Price and seller come from the database, never from the user
            const created = await Order.create(
                [
                    {
                        product: reservedProduct._id,
                        buyer: req.user._id,
                        seller: reservedProduct.seller,
                        totalPrice: reservedProduct.price,
                        shippingAddress,
                        phone,
                        paymentMethod: "Cash on Delivery"
                    }
                ],
                { session }
            );

            order = created[0];
        });

        await order.populate([
            { path: "product", select: PRODUCT_FIELDS },
            { path: "seller", select: USER_FIELDS }
        ]);

        return res.status(201).json(order);
    } catch (error) {
        return handleError(res, error);
    } finally {
        await session.endSession();
    }
};

// ---------------------------------------------------------------
// GET /api/orders/my-orders  — Orders I bought
// ---------------------------------------------------------------
const getMyOrders = async (req, res) => {
    try {
        const orders = await Order.find({ buyer: req.user._id })
            .populate("product", PRODUCT_FIELDS)
            .populate("seller", USER_FIELDS)
            .sort({ createdAt: -1 });

        return res.status(200).json(orders);
    } catch (error) {
        return handleError(res, error);
    }
};

// ---------------------------------------------------------------
// GET /api/orders/my-sales  — Orders other people placed on my items
// ---------------------------------------------------------------
const getMySales = async (req, res) => {
    try {
        const orders = await Order.find({ seller: req.user._id })
            .populate("product", PRODUCT_FIELDS)
            .populate("buyer", USER_FIELDS)
            .sort({ createdAt: -1 });

        return res.status(200).json(orders);
    } catch (error) {
        return handleError(res, error);
    }
};

// ---------------------------------------------------------------
// GET /api/orders/:id  — One order (only its buyer or seller)
// ---------------------------------------------------------------
const getOrderById = async (req, res) => {
    try {
        if (!isValidId(req.params.id)) {
            throw new AppError(400, "Invalid order ID");
        }

        const order = await Order.findById(req.params.id);

        if (!order) {
            throw new AppError(404, "Order not found");
        }

        const isBuyer = order.buyer.equals(req.user._id);
        const isSeller = order.seller.equals(req.user._id);

        if (!isBuyer && !isSeller) {
            throw new AppError(403, "You are not allowed to view this order");
        }

        await order.populate([
            { path: "product", select: PRODUCT_FIELDS },
            { path: "buyer", select: USER_FIELDS },
            { path: "seller", select: USER_FIELDS }
        ]);

        return res.status(200).json(order);
    } catch (error) {
        return handleError(res, error);
    }
};

// ---------------------------------------------------------------
// PUT /api/orders/:id/status  — Cancel, confirm or complete
// ---------------------------------------------------------------

// Who may move an order from which status to which status
const TRANSITIONS = {
    Cancelled: { from: "Pending", by: "buyer", productStatus: "Available" },
    Confirmed: { from: "Pending", by: "seller", productStatus: null },
    Completed: { from: "Confirmed", by: "seller", productStatus: "Sold" }
};

const updateOrderStatus = async (req, res) => {
    const session = await mongoose.startSession();

    try {
        const { status } = req.body;

        if (!isValidId(req.params.id)) {
            throw new AppError(400, "Invalid order ID");
        }

        const rule = TRANSITIONS[status];

        if (!rule) {
            throw new AppError(400, "Status must be Cancelled, Confirmed or Completed");
        }

        const order = await Order.findById(req.params.id);

        if (!order) {
            throw new AppError(404, "Order not found");
        }

        const isBuyer = order.buyer.equals(req.user._id);
        const isSeller = order.seller.equals(req.user._id);

        if (!isBuyer && !isSeller) {
            throw new AppError(403, "You are not allowed to change this order");
        }
        if (rule.by === "buyer" && !isBuyer) {
            throw new AppError(403, "Only the buyer can cancel this order");
        }
        if (rule.by === "seller" && !isSeller) {
            throw new AppError(403, `Only the seller can mark this order as ${status}`);
        }
        if (order.status !== rule.from) {
            throw new AppError(
                400,
                `A ${order.status} order cannot be changed to ${status}`
            );
        }

        let updatedOrder;

        await session.withTransaction(async () => {
            // Atomic: only update if the status hasn't changed meanwhile
            updatedOrder = await Order.findOneAndUpdate(
                { _id: order._id, status: rule.from },
                { $set: { status } },
                { returnDocument: "after", session }
            );

            if (!updatedOrder) {
                throw new AppError(409, "This order was just updated. Please refresh the page.");
            }

            // Keep the product status in sync with the order
            if (rule.productStatus) {
                await Product.updateOne(
                    { _id: order.product, status: "Reserved" },
                    { $set: { status: rule.productStatus } },
                    { session }
                );
            }
        });

        await updatedOrder.populate([
            { path: "product", select: PRODUCT_FIELDS },
            { path: "buyer", select: USER_FIELDS },
            { path: "seller", select: USER_FIELDS }
        ]);

        return res.status(200).json(updatedOrder);
    } catch (error) {
        return handleError(res, error);
    } finally {
        await session.endSession();
    }
};

// ---------------------------------------------------------------
// DELETE /api/orders/:id  — Remove a cancelled order from history
// ---------------------------------------------------------------
const deleteOrder = async (req, res) => {
    try {
        if (!isValidId(req.params.id)) {
            throw new AppError(400, "Invalid order ID");
        }

        const order = await Order.findById(req.params.id);

        if (!order) {
            throw new AppError(404, "Order not found");
        }
        if (!order.buyer.equals(req.user._id)) {
            throw new AppError(403, "Only the buyer can delete this order");
        }
        if (order.status !== "Cancelled") {
            throw new AppError(400, "Only cancelled orders can be deleted");
        }

        // If UC4's Review model exists, make sure no review points to this order
        if (mongoose.models.Review) {
            const reviewCount = await mongoose.models.Review.countDocuments({ order: order._id });

            if (reviewCount > 0) {
                throw new AppError(400, "This order has reviews and cannot be deleted");
            }
        }

        await order.deleteOne();

        return res.status(200).json({ message: "Order deleted successfully" });
    } catch (error) {
        return handleError(res, error);
    }
};

module.exports = {
    createOrder,
    getMyOrders,
    getMySales,
    getOrderById,
    updateOrderStatus,
    deleteOrder
};