import mongoose from "mongoose";
import { TRANSACTION_CATEGORY_VALUES } from "../constants/transactionCategories.js";

const transactionSchema = new mongoose.Schema({
    userId: {
		type: mongoose.Schema.Types.ObjectId,
		ref: "User",
		required: true,
	},
	description: {
		type: String,
		required: true,
		trim: true,
		minlength: 1,
		maxlength: 200,
	},
	paymentType: {
		type: String,
		enum: ["cash", "card"],
		required: true,
	},
	category: {
		type: String,
		enum: TRANSACTION_CATEGORY_VALUES,
		required: true,
	},
	amount: {
		type: Number,
		required: true,
		min: 0,
	},
	location: {
		type: String,
		default: "Unknown",
		trim: true,
		maxlength: 120,
	},
	date: {
		type: Date,
		required: true,
	},
}, { timestamps: true });

transactionSchema.index({ userId: 1, date: -1 });

const Transaction = mongoose.model("Transaction", transactionSchema)

export default Transaction;