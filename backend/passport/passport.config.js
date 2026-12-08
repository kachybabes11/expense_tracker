import passport from "passport";
import bcrypt from "bcryptjs";

import User from "../models/user.model.js";
import {GraphQLLocalStrategy} from "graphql-passport";

export const passportConfig = () => {
    passport.serializeUser((user, done) => {
        done(null, String(user._id));
    });

    passport.deserializeUser(async (id, done) => {
        try {
            const user = await User.findById(id);
            done(null, user);
        } catch (err) {
            done(err);
        }
    });

    passport.use(
        new GraphQLLocalStrategy(async (username, password, done) => {
            try {
                const user = await User.findOne({ username }).select("+password");

                if (!user) {
                    return done(null, false, { message: "Invalid credentials" });
                }

                const isMatch = await bcrypt.compare(password, user.password);

                if (!isMatch) {
                    return done(null, false, { message: "Invalid credentials" });
                }

                return done(null, user);
            } catch (err) {
                return done(err);
            }
        })
    );
}
