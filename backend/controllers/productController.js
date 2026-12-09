const mongoose = require("mongoose");
const Product = require("../models/Product");

const categories = ["Clothing", "Shoes", "Bags", "Accessories"];

// GET /api/products
const getProducts = async (req, res) => {
    try {
        const filter = { status: "Available" };
        const category = req.query.category;

        if (category !== undefined) {
            if (
                typeof category !== "string" ||
                !categories.includes(category)
            ) {
                return res.status(400).json({
                    message: "Please select a valid category"
                });
            }

            filter.category = category;
        }

        const products = await Product.find(filter)
            .sort({ createdAt: -1 });

        return res.status(200).json(products);
    } catch (error) {
        console.error("Browse products failed:", error.message);

        return res.status(500).json({
            message: "Unable to load listings. Please try again."
        });
    }
};

// GET /api/products/mine
const getMyProducts = async (req, res) => {
    try {
        const products = await Product.find({
            seller: req.user._id
        }).sort({ createdAt: -1 });

        return res.status(200).json(products);
    } catch (error) {
        console.error("Load my listings failed:", error.message);

        return res.status(500).json({
            message: "Unable to load your listings. Please try again."
        });
    }
};

// GET /api/products/:id
const getProductById = async (req, res) => {
    try {
        if (!mongoose.isObjectIdOrHexString(req.params.id)) {
            return res.status(400).json({
                message: "Invalid product ID"
            });
        }

        const product = await Product.findById(req.params.id);

        if (!product) {
            return res.status(404).json({
                message: "Listing not found"
            });
        }

        return res.status(200).json(product);
    } catch (error) {
        console.error("Load product failed:", error.message);

        return res.status(500).json({
            message: "Unable to load this listing. Please try again."
        });
    }
};
// POST /api/products
const createProduct = async (req, res) => {
    try {
        const body = req.body;

        if (!body || typeof body !== "object" || Array.isArray(body)) {
            return res.status(400).json({
                message: "Please provide listing details"
            });
        }

        const allowedFields = [
            "title",
            "description",
            "category",
            "size",
            "brand",
            "condition",
            "price",
            "imageUrl"
        ];

        const invalidFields = Object.keys(body).filter(
            (field) => !allowedFields.includes(field)
        );

        if (invalidFields.length > 0) {
            return res.status(400).json({
                message: "Only listing details can be submitted"
            });
        }

        for (const field of allowedFields) {
            if (
                field !== "price" &&
                body[field] !== undefined &&
                typeof body[field] !== "string"
            ) {
                return res.status(400).json({
                    message: `${field} must be text`
                });
            }
        }

        if (
            typeof body.price !== "number" ||
            !Number.isFinite(body.price) ||
            body.price <= 0
        ) {
            return res.status(400).json({
                message: "Price must be a number greater than zero"
            });
        }

        const details = {};

        for (const field of allowedFields) {
            if (body[field] !== undefined) {
                details[field] = body[field];
            }
        }

        const product = await Product.create({
            ...details,
            seller: req.user._id,
            status: "Available"
        });

        return res.status(201).json(product);
    } catch (error) {
        if (error.name === "ValidationError") {
            return res.status(400).json({
                message: Object.values(error.errors)
                    .map((item) => item.message)
                    .join(". ")
            });
        }

        console.error("Create product failed:", error.message);

        return res.status(500).json({
            message: "Unable to create your listing. Please try again."
        });
    }
};
// PUT /api/products/:id
const updateProduct = async (req, res) => {
    try {
        if (!mongoose.isObjectIdOrHexString(req.params.id)) {
            return res.status(400).json({
                message: "Invalid product ID"
            });
        }

        const product = await Product.findById(req.params.id);

        if (!product) {
            return res.status(404).json({
                message: "Listing not found"
            });
        }

        if (!product.seller.equals(req.user._id)) {
            return res.status(403).json({
                message: "You can only edit your own listings"
            });
        }

        const body = req.body;

        if (
            !body ||
            typeof body !== "object" ||
            Array.isArray(body) ||
            Object.keys(body).length === 0
        ) {
            return res.status(400).json({
                message: "Please provide details to update"
            });
        }

        const allowedFields = [
            "title",
            "description",
            "category",
            "size",
            "brand",
            "condition",
            "price",
            "imageUrl"
        ];

        const updates = {};

        for (const field of Object.keys(body)) {
            if (!allowedFields.includes(field)) {
                return res.status(400).json({
                    message: "Only listing details can be edited"
                });
            }

            if (field === "price") {
                if (
                    typeof body.price !== "number" ||
                    !Number.isFinite(body.price) ||
                    body.price <= 0
                ) {
                    return res.status(400).json({
                        message: "Price must be a number greater than zero"
                    });
                }
            } else if (typeof body[field] !== "string") {
                return res.status(400).json({
                    message: `${field} must be text`
                });
            }

            updates[field] = body[field];
        }

        const updatedProduct = await Product.findOneAndUpdate(
            {
                _id: product._id,
                seller: req.user._id
            },
            { $set: updates },
            {
                new: true,
                runValidators: true
            }
        );

        if (!updatedProduct) {
            return res.status(404).json({
                message: "Listing is no longer available to edit"
            });
        }

        return res.status(200).json(updatedProduct);
    } catch (error) {
        if (error.name === "ValidationError") {
            return res.status(400).json({
                message: Object.values(error.errors)
                    .map((item) => item.message)
                    .join(". ")
            });
        }

        console.error("Update product failed:", error.message);

        return res.status(500).json({
            message: "Unable to update your listing. Please try again."
        });
    }
};
// DELETE /api/products/:id
const deleteProduct = async (req, res) => {
    try {
        if (!mongoose.isObjectIdOrHexString(req.params.id)) {
            return res.status(400).json({
                message: "Invalid product ID"
            });
        }

        const product = await Product.findById(req.params.id);

        if (!product) {
            return res.status(404).json({
                message: "Listing not found"
            });
        }

        if (!product.seller.equals(req.user._id)) {
            return res.status(403).json({
                message: "You can only delete your own listings"
            });
        }

        if (product.status !== "Available") {
            return res.status(409).json({
                message: "Reserved or sold listings cannot be deleted"
            });
        }

        // Use the existing database connection.
        // Check all orders, regardless of their status.
        const linkedOrder = await Product.db
            .collection("orders")
            .findOne(
                { product: product._id },
                { projection: { _id: 1 } }
            );

        if (linkedOrder) {
            return res.status(409).json({
                message: "This listing has an order history and cannot be deleted"
            });
        }

        const result = await Product.deleteOne({
            _id: product._id,
            seller: req.user._id,
            status: "Available"
        });

        if (result.deletedCount === 0) {
            return res.status(409).json({
                message: "The listing changed or was removed. Please refresh."
            });
        }

        return res.status(200).json({
            message: "Listing deleted successfully"
        });
    } catch (error) {
        console.error("Delete product failed:", error.message);

        return res.status(500).json({
            message: "Unable to delete your listing. Please try again."
        });
    }
};
module.exports = {
    getProducts,
    getMyProducts,
    getProductById,
    createProduct,
    updateProduct,
    deleteProduct
};