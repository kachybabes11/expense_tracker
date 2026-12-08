import Transaction from "../models/transaction.model.js";
import User from "../models/user.model.js";

const requireAuthenticatedUser = (context) => {
    const user = context.getUser();
    if (!user) {
        throw new Error("Not authenticated");
    }
    return user;
};

const transactionResolver = {
    Query: {
        transactions: async (parent, args, context) => {
            const user = requireAuthenticatedUser(context);
            try {
                return await Transaction.find({ userId: user._id }).sort({
                    date: -1,
                    _id: -1,
                });
            } catch (error) {
                console.error("Error fetching transactions:", error);
                throw new Error("Error fetching transactions");
            }
        },
        transaction: async (parent, { transactionId }, context) => {
            const user = requireAuthenticatedUser(context);
            try {
                const transaction = await Transaction.findOne({
                    _id: transactionId,
                    userId: user._id,
                });
                return transaction;
            } catch (error) {
                console.error("Error fetching transaction:", error);
                throw new Error("Error fetching transaction");
            }
        },
        categoryStatistics: async (parent, args, context) => {
            const user = requireAuthenticatedUser(context);
            try {
                return await Transaction.aggregate([
                    { $match: { userId: user._id } },
                    {
                        $group: {
                            _id: "$category",
                            totalAmount: { $sum: "$amount" },
                            count: { $sum: 1 },
                        },
                    },
                    { $sort: { totalAmount: -1, _id: 1 } },
                    {
                        $project: {
                            _id: 0,
                            category: "$_id",
                            totalAmount: 1,
                            count: 1,
                        },
                    },
                ]);
            } catch (error) {
                console.error("Error fetching category statistics:", error);
                throw new Error("Error fetching category statistics");
            }
        },
    },
    Mutation: {
        createTransaction: async (parent, { input }, context) => {
            const user = requireAuthenticatedUser(context);
            try {
                const transaction = new Transaction({
                    ...input,
                    description: input.description.trim(),
                    location: input.location?.trim() || "Unknown",
                    userId: user._id,
                });
                await transaction.save();
                return transaction;
            } catch (error) {
                console.error("Error creating transaction:", error);
                throw new Error("Error creating transaction");
            }
        },
        updateTransaction: async (parent, { input }, context) => {
            const user = requireAuthenticatedUser(context);
            try {
                const { transactionId, ...updates } = input;
                const updatedTransaction = await Transaction.findOneAndUpdate(
                    { _id: transactionId, userId: user._id },
                    { $set: updates },
                    { new: true, runValidators: true },
                );
                if (!updatedTransaction) {
                    throw new Error("Transaction not found");
                }
                return updatedTransaction;
            } catch (error) {
                console.error("Error updating transaction:", error);
                if (error.message === "Transaction not found") {
                    throw error;
                }
                throw new Error("Error updating transaction");
            }
        },
        deleteTransaction: async (parent, { transactionId }, context) => {
            const user = requireAuthenticatedUser(context);
            try {
                const deletedTransaction = await Transaction.findOneAndDelete({
                    _id: transactionId,
                    userId: user._id,
                });
                if (!deletedTransaction) {
                    throw new Error("Transaction not found");
                }
                return deletedTransaction;
            } catch (error) {
                console.error("Error deleting transaction:", error);
                if (error.message === "Transaction not found") {
                    throw error;
                }
                throw new Error("Error deleting transaction");
            }
        },
    },
    Transaction: {
        date: (transaction) => new Date(transaction.date).toISOString(),
        createdAt: (transaction) => transaction.createdAt.toISOString(),
        updatedAt: (transaction) => transaction.updatedAt.toISOString(),
        user: (transaction) => User.findById(transaction.userId),
    },
};

export default transactionResolver;
