import { ObjectId } from "mongodb";
import mongoose from "mongoose";
const Schema = mongoose.Schema;

let inventorySchema = new Schema({
    productName: { type: String, minlength: 1, maxlength: 256, required: false },
    productId: {  type: mongoose.Schema.Types.ObjectId, ref: 'Products'  },
    totalCount: { type: String, minlength: 6, maxlength: 15, trim: true, required: false },
    purchasedCount: { type: String, minlength: 6, maxlength: 15, trim: true, required: false },
}, { timestamps: true });

export default mongoose.model('Inventories', inventorySchema);