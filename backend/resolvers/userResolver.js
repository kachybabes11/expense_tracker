import User from "../models/user.model.js";
import Transaction from "../models/transaction.model.js";
import bcrypt from "bcryptjs";

const userResolver = {
    Mutation : {
        signUp: async (parent, { input }, context) => {
            try {

                const {username, name, password, gender} = input;

                if (!username || !name || !password || !gender) {
                    throw new Error("All fields are required");
                }

                const existingUser = await User.findOne({ username });
                if (existingUser) {
                    throw new Error("User already exists");
                }
                const salt = await bcrypt.genSalt(12);
                const hashedPassword = await bcrypt.hash(password, salt);

                const avatarUrl = `https://api.dicebear.com/11.x/lorelei/svg?seed=${encodeURIComponent(username)}`;
                
                const user = new User({
                    username,
                    name,
                    password: hashedPassword,
                    gender,
                    profilePicture: avatarUrl
                });

                await user.save();
                await context.login(user);
                return user;

            } catch (error) {
                throw new Error(error.message || "Error signing up user");
            }
        },
        login: async (parent, { input }, context) => {
            try {
                const { username, password } = input;

                const {user} = await context.authenticate("graphql-local", { username, password });
                
                if (!user) {
                    throw new Error("Invalid credentials");
                }

                await context.login(user);
                return user;
            } catch (error) {
                throw new Error(error.message || "Error logging in");
            }
        },
        logout: async (parent, args, context) => {
            try {
                await context.logout();
                await new Promise((resolve, reject) => {
                    context.req.session.destroy((error) => {
                        if (error) {
                            reject(error);
                            return;
                        }
                        resolve();
                    });
                });
                context.res.clearCookie("connect.sid", { path: "/" });
                return { message: "Logged out successfully" };
            } catch (error) {
                throw new Error(error.message || "Error logging out");
            }
        },
    },
    Query: {
        authUser: async (parent,args,context) => {
            try{
                return context.getUser() || null;
            }catch(error){
                console.error("Error fetching authenticated user:", error);
                throw new Error("Error fetching authenticated user");
            }
        },
        user: async (parent, { userId }, context) => {
            try {
                const authenticatedUser = context.getUser();
                if (!authenticatedUser) {
                    throw new Error("Not authenticated");
                }
                if (String(authenticatedUser._id) !== userId) {
                    throw new Error("Not authorized");
                }
                const user = await User.findById(userId);
                if (!user) {
                    throw new Error("User not found");
                }
                return user;
            } catch (error) {
                console.error("Error fetching user:", error);
                throw new Error("Error fetching user");
            }
        }
    },
    User: {
        transactions: async (parent) => {
            try {
                return await Transaction.find({ userId: parent._id }).sort({
                    date: -1,
                    _id: -1,
                });
            } catch (error) {
                console.error("Error fetching transactions for user:", error);
                throw new Error("Error fetching transactions for user");
            }
        }
    }
};

export default userResolver;