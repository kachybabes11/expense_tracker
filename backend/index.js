
import express from "express";
import http from "http";
import cors from "cors";
import "dotenv/config";
import dns from "node:dns";

dns.setServers(["8.8.8.8", "1.1.1.1"]);

import passport from "passport";
import session from "express-session";
import connectMongo from "connect-mongodb-session";

import { ApolloServer } from "@apollo/server";
import { expressMiddleware } from "@as-integrations/express5";
import { buildContext } from "graphql-passport";
import { ApolloServerPluginDrainHttpServer } from "@apollo/server/plugin/drainHttpServer";

import mergedResolvers from "./resolvers/index.js";
import mergedTypeDefs from "./typeDefs/index.js";

import { connectDB } from "./db/connectDB.js";
import { passportConfig } from "./passport/passport.config.js";

const PORT = process.env.PORT || 4000;

const httpServer = http.createServer();
const app = express();

const MongoStore = connectMongo(session);

const startServer = async () => {
  try {
    const requiredEnvironmentVariables = [
      "MONGO_URI",
      "SESSION_SECRET",
      "FRONTEND_URL",
    ];
    const missingEnvironmentVariables = requiredEnvironmentVariables.filter(
      (key) => !process.env[key],
    );
    if (missingEnvironmentVariables.length > 0) {
      throw new Error(
        `Missing required environment variables: ${missingEnvironmentVariables.join(", ")}`,
      );
    }

    // Connect to MongoDB
    await connectDB();

    // Configure MongoDB session store
    const store = new MongoStore({
      uri: process.env.MONGO_URI,
      collection: "sessions",
    });

    store.on("error", (error) => {
      console.error("Session store error:", error);
    });

    // Configure Passport
    passportConfig();

    // Configure Express session
    const isProduction = process.env.NODE_ENV === "production";
    app.use(
      session({
        secret: process.env.SESSION_SECRET,
        resave: false,
        saveUninitialized: false,
        cookie: {
          maxAge: 7 * 24 * 60 * 60 * 1000,
          httpOnly: true,
          secure: isProduction,
          sameSite: isProduction ? "none" : "lax",
        },
        store,
      }),
    );

    app.use(passport.initialize());
    app.use(passport.session());

    // Initialize Apollo Server
    const server = new ApolloServer({
      typeDefs: mergedTypeDefs,
      resolvers: mergedResolvers,
      plugins: [
        ApolloServerPluginDrainHttpServer({ httpServer }),
      ],
    });

    await server.start();

    // GraphQL endpoint
    app.use(
      "/graphql",
      cors({
        origin: process.env.FRONTEND_URL,
        credentials: true,
      }),
      express.json(),
      expressMiddleware(server, {
        context: async ({ req, res }) =>
          buildContext({ req, res }),
      }),
    );

    // Attach Express to HTTP server
    httpServer.on("request", app);

    // Start listening
    await new Promise((resolve) => {
      httpServer.listen(PORT, resolve);
    });

    console.log(`🚀 Server ready at http://localhost:${PORT}/graphql`);
  } catch (error) {
    console.error("Server startup failed:", error);
    process.exit(1);
  }
};

startServer();
