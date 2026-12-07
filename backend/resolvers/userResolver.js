import User from "../models/User.js";
import bcrypt from "bcryptjs";

const userResolver = {
    Mutation : {
        signup: async (parent, { input }, context) => {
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

                const boyProfilePic = `https://avatar.iran.liara.run/boy/${username}`;
                const girlProfilePic = `https://avatar.iran.liara.run/girl/${username}`;
                
                const user = new User({
                    username,
                    name,
                    password: hashedPassword,
                    gender,
                    profilePic: gender === "male" ? boyProfilePic : girlProfilePic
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
                    throw new Error("User not found");
                }

                const isMatch = await bcrypt.compare(password, user.password);
                if (!isMatch) {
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
                req.session.destroy((err)=> {
                    if(err) {
                        throw new Error("Error destroying session");
                    }
                });
                res.clearCookie("connect.sid", { path: "/login" });
                return { message: "Logged out successfully" };
            } catch (error) {
                throw new Error(error.message || "Error logging out");
            }
        },
    },
    Query: {
        authUser: async (parent,args,context) => {
            try{
                const user = await context.getUser();
                if(!user){
                    throw new Error("Not authenticated");
                }
                return user;
            }catch(error){
                console.error("Error fetching authenticated user:", error);
                throw new Error("Error fetching authenticated user");
            }
        },
        user: async (parent, { userId }, context) => {
            try {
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
    }
};

export default userResolver;