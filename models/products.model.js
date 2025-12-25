const mongoose = require("mongoose");
const { Schema } = mongoose;

const productSchema = new Schema({
    productId: {type:String,unique:true},
    productName: {type:String,},
    description: {type:String}, 
    price: {type:Number, default:0,min:0},
    stock: {type:Number, default:0,min:0}


},{    timestamps: true
})
    
module.exports = mongoose.model("products", productSchema);