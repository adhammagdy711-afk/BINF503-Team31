const express = require("express");
const protect = require("../middleware/authMiddleware");

const {
    getProducts,
    getMyProducts,
    getProductById,
    createProduct,
    updateProduct,
    deleteProduct
} = require("../controllers/productController");

const router = express.Router();

router.get("/", getProducts);
router.post("/", protect, createProduct);

// Keep /mine above /:id.
router.get("/mine", protect, getMyProducts);

router.get("/:id", getProductById);
router.put("/:id", protect, updateProduct);
router.delete("/:id", protect, deleteProduct);

module.exports = router;