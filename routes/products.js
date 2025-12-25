var express = require("express");
var router = express.Router();
var productSchema = require("../models/products.model");

const {verifyToken, isAdmin} = require("../middleware/token.middleware");

/* GET all products. */
// router.get("/",verifyToken, isAdmin, async function (req, res, next) {
//   let products = await productSchema.find();
//   res.send(products);
// });


router.get("/", async function (req, res, next) {
  let products = await productSchema.find();
  res.send(products);
});

/* get product by id */
router.get("/:id", async function (req, res, next) {
  try {
    const { id } = req.params;
    const product = await productSchema.findById(id);
    if (!product) {
      return res.status(400).send("Invalid product id");
    }
    res.status(200).send(product);
  } catch (err) {
    res.status(404).send("not found id");
  }
});

/*create produch */
router.post("/",verifyToken, isAdmin, async function (req, res, next) {
  let { productId, productName, description, price, stock } = req.body;
  try {
    let Product = new productSchema({
      productId,
      productName,
      description,
      price,
      stock,
    });

    await Product.save();
    res.status(201).send(Product);
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({
        message: "รหัสสินค้านี้ (productId) มีอยู่ในระบบแล้ว กรุณาใช้รหัสอื่น",
      });
    }
    res.status(500).json({ error: err.message });
  }
});

/*update data product */
router.put("/:id",verifyToken, isAdmin, async function (req, res, next) {
  let { productId, productName, description, price, stock } = req.body;
  let { id } = req.params;

  try {
    let product = await productSchema.findByIdAndUpdate(
      id,
      {
        productId,
        productName,
        description,
        price,
        stock,
      },
      { new: true }
    );
    res.send(product);
  } catch (err) {
    return res.status(500).send(err);
  }
});

// Delete user
router.delete("/:id",verifyToken, isAdmin, async function (req, res, next) {
  try {
    let { id } = req.params;
    let product = await productSchema.findByIdAndDelete(id);
    
    if (!product) {
      return res.status(404).send("Not found id");
    }
    res.send(product);
  } catch (err) {
    return res.status(500).send(err);
  }
});

module.exports = router;
