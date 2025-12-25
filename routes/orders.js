var express = require("express");
var router = express.Router();
const User = require("../models/users.model");
const Order = require("../models/orders.model");
const Product = require("../models/products.model");
const { verifyToken, isAdmin } = require("../middleware/token.middleware");


  
// CREATE ORDER
router.post("/", verifyToken, async function (req, res) {
  try {
    const { items } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).send("items is required");
    }

    // 🔥 ดึง user เพื่อเอา firstName / lastName
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).send("User not found");
    }

    let orderItems = [];
    let totalAmount = 0;

    for (const item of items) {
      const product = await Product.findOne({
        productId: item.productId,
      });

      if (!product) {
        return res.status(404).send("Product not found");
      }

      if (product.stock < item.quantity) {
        return res.status(400).send("Stock not enough");
      }

      const itemTotal = product.price * item.quantity;

      orderItems.push({
        product: product._id,
        quantity: item.quantity,
        price: product.price,
        totalPrice: itemTotal,
      });

      product.stock -= item.quantity;
      await product.save();

      totalAmount += itemTotal;
    }

    const order = await Order.create({
      orderCode: "ORD" + Date.now(),
      items: orderItems,

      // 🔥 เก็บทั้ง id และชื่อ
      user: user._id,
      firstName: user.firstName,
      lastName: user.lastName,

      totalAmount,
    });

    res.status(201).json(order);
  } catch (err) {
    res.status(500).json(err);
  }
});

// ==============================
// GET ALL ORDERS (admin only)
// ==============================
router.get("/", verifyToken, isAdmin, async function (req, res) {
  const orders = await Order.find()
    .populate("user", "username")
    .populate("items.product", "productName price");

  res.json(orders);
});


// ==============================
// GET ORDER BY ID
// (admin หรือ เจ้าของ order)
// ==============================
router.get("/:id", verifyToken, async function (req, res) {
  const order = await Order.findById(req.params.id)
    .populate("user", "username")
    .populate("items.product", "productName price");

  if (!order) {
    return res.status(404).send("Order not found");
  }

  if (
    req.user.role !== "admin" &&
    order.user._id.toString() !== req.user.id
  ) {
    return res.status(403).send("Forbidden");
  }

  res.json(order);
});

module.exports = router;
