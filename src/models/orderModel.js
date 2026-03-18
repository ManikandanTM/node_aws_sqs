import { ObjectId } from "mongodb";
import mongoose from "mongoose";
const Schema = mongoose.Schema;

let orderSchema = new Schema({
    customerId: {  type: mongoose.Schema.Types.ObjectId, ref: 'Customers'  },
    customerName: { type: String, minlength: 1, maxlength: 256, required: false },
    customerEmail: { type: String, minlength: 1, maxlength: 256, required: false },
    productName: { type: String, minlength: 1, maxlength: 256, required: false },
    productId: {  type: mongoose.Schema.Types.ObjectId, ref: 'Products'  },
    status: { type: String, enum: ['pending', 'verified', 'processing', 'shipped', 'completed'], default: 'pending' },
}, { timestamps: true });

export default mongoose.model('Orders', orderSchema);