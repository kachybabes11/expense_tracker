import Transaction from "../models/Transaction.js";

const transactionResolver = {
    Query : {
        transactions: async (parent, args, context) => {
            try {
                if(!context.getUser) {
                    throw new Error("Not authenticated");
                }
                const userId = await context.getUser()._id;
                const transactions = await Transaction.find({ userId });
                return transactions;
            } catch (error) {
                console.error("Error fetching transactions:", error);
                throw new Error("Error fetching transactions");
            }
        },
        transaction: async (parent, { transactionId }, context) => {
            try {
                const transaction = await Transaction.findById(transactionId);
                if (!transaction) {
                    throw new Error("Transaction not found");
                }
                return transaction;
            } catch (error) {
                console.error("Error fetching transaction:", error);
                throw new Error("Error fetching transaction");
            }
        }
    },
    Mutation : {
        createTransaction: async (parent, { input }, context) => {
            try {
                const user = await context.getUser();
                const transaction = new Transaction({
                    ...input,
                    userId: user._id
                });
                await transaction.save();
                return transaction;
            } catch (error) {
                console.error("Error creating transaction:", error);
                throw new Error("Error creating transaction");
            }
        },
        updateTransaction: async (parent, { input }, context) => {
            try {
                const updatedTransaction = await Transaction.findByIdAndUpdate(input.transactionId, input, { new: true });
                if (!updatedTransaction) {
                    throw new Error("Transaction not found");
                }
                return updatedTransaction;
            } catch (error) {
                console.error("Error updating transaction:", error);
                throw new Error("Error updating transaction");
            }
        },
        deleteTransaction: async (parent, { transactionId }, context) => {
            try {
                const deletedTransaction = await Transaction.findByIdAndDelete(transactionId);
                if (!deletedTransaction) {
                    throw new Error("Transaction not found");
                }
                return deletedTransaction;
            } catch (error) {
                console.error("Error deleting transaction:", error);
                throw new Error("Error deleting transaction");
            }
        }
    }
};

export default transactionResolver;