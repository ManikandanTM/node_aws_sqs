import { ObjectId } from "mongodb";
import mongoose from "mongoose";
const Schema = mongoose.Schema;

let productSchema = new Schema({
    // productId: { type: mongoose.ObjectId },
    name: { type: String, minlength: 3, maxlength: 256, required: true },
    description: { type: String, minlength: 6, maxlength: 320, trim: true, required: false },
    model: { type: String, minlength: 3, maxlength: 255, trim: true, required: false },
    price: { type: String, minlength: 3, maxlength: 255, trim: true, required: true },
}, { timestamps: true });

export default mongoose.model('Products', productSchema);