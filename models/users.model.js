const mongoose = require("mongoose");
const { Schema } = mongoose;

const userSchema = new Schema(
  {
    username: { type: String, unique: true },
    password: { type: String },
    fname: { type: String },
    lname: { type: String },
    gender: { type: String, enum: ["male", "female"] },
    age: { type: Number, min: 1 },
    role: { type: String, enum: ["user", "admin"], default: "user" },
  },
  {
    timestamps: true,
  }
);


module.exports = mongoose.model('users', userSchema)