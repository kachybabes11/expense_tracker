import passport from "passport";
import bcrypt from "bcrypt";

import User from "../models/User.js";
import {GraphQLLocalStrategy} from "graphql-passport";

export const passportConfig = () => {
    passport.serializeUser((user, done) => {
        console.log("Serializing user:", user);
        done(null, user._id);
    });

    passport.deserializeUser(async (id, done) => {
        console.log("Deserializing user:", id);
        try {
            const user = await User.findById(id);
            console.log("Deserialized user:", user);
            done(null, user);
        } catch (err) {
            done(err);
        }
    });

    passport.use(
        new GraphQLLocalStrategy(async (username, password, done) => {
            try {
                const user = await User.findOne({ username });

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
