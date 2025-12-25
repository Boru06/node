var express = require("express");

const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");
var userSchema = require("../models/users.model");
var { verifyToken,isAdmin} = require("../middleware/token.middleware")

var router = express.Router();

/* GET all users */
router.get("/", async function (req, res, next) {
  const users = await userSchema.find().select("-password");
  res.send(users);
});

// login 
router.post('/login', async function (req,res,next) {
    try {
    const { username, password } = req.body;

    if (!username || !password) { 
      return res.status(400).send("username and password required");
    }

    const user = await userSchema.findOne({ username });
    if (!user) {
      return res.status(404).send("not found user");
    }

    // 🔥 กัน bcrypt พัง
    if (typeof user.password !== "string") {
      return res.status(500).send("password data invalid");
    }

    const match = await bcrypt.compare(
      String(password),
      user.password
    );

    if (!match) {
      return res.status(401).send("password incorrect");
    }

    const payload = {
      id: user._id,
      role: user.role
    };

    const token = jwt.sign(payload, process.env.JWT_SECRET, {
      expiresIn: "1h"
    });

    res.send({
      message: "login success",
      token
    });
  } catch (err) {
    console.error(err);
    res.status(500).send("Internal Server Error");
  }
});

//register
router.post("/register", async (req, res) => {
  try {
    const { username, password, fname, lname, gender, age } = req.body;

    if (!username || !password) {
      return res.status(400).send("username and password required");
    }

    const existUser = await userSchema.findOne({ username });
    if (existUser) {
      return res.status(409).send("username already exists");
    }

    const hashPassword = await bcrypt.hash(password, 10);

    const user = new userSchema({
      username,
      password: hashPassword,
      fname,
      lname,
      gender,
      age,
      role: "user"
    });

    await user.save();
    res.status(201).send("Register success");
  } catch (err) {
    console.error(err);
    res.status(500).send("Internal Server Error");
  }
});

//update data user
router.put("/:id", verifyToken, isAdmin, async function (req, res, next) {
  try {
    const { id } = req.params;
    // 1. รับค่าทั้งหมดมาจาก req.body
    let updateData = { ...req.body };

    // 2. เช็คว่ามีการส่ง password มาไหม ถ้ามีก็ Hash ก่อน
    if (updateData.password) {
      updateData.password = await bcrypt.hash(updateData.password, 10);
    }

    // 3. ส่ง updateData (ที่มีข้อมูลครบ) ไปอัปเดต
    const user = await userSchema.findByIdAndUpdate(
      id,
      updateData, 
      { new: true }
    ).select("-password");

    if (!user) {
      return res.status(404).send("not found id");
    }
    
    res.send(user);

  } catch (error) { // ควรรับ error parameter มาด้วยเพื่อดู log ถ้าจำเป็น
    console.error(error); // เพิ่ม log หน่อยจะได้รู้ว่าพังเพราะอะไร
    return res.status(400).send("invalid id or bad request");
  }
});

//delete user
router.delete("/:id", verifyToken,
  isAdmin, async (req, res) => {
    try {
      const { id } = req.params;

      const user = await userSchema.findByIdAndDelete(id);
      if (!user) {
        return res.status(404).send("not found id");
      }

      res.status(200).send("Delete success");
    } catch (err) {
      res.status(400).send("invalid id");
    }
  });


module.exports = router;
