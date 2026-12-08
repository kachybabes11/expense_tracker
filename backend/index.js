import path from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import http from "http";
import cors from "cors";
import "dotenv/config";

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
import job from "./cron.js";

job.start();

const PORT = process.env.PORT || 4000;

const httpServer = http.createServer();
const app = express();
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const frontendDistPath = path.resolve(__dirname, "..", "frontend", "dist");
const frontendIndexPath = path.join(frontendDistPath, "index.html");

const MongoStore = connectMongo(session);


const startServer = async () => {
  try {
    const requiredEnvironmentVariables = [
      "MONGO_URI",
      "SESSION_SECRET",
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
    if (isProduction) {
      app.set("trust proxy", 1);
    }
    app.use(
      session({
        secret: process.env.SESSION_SECRET,
        resave: false,
        saveUninitialized: false,
        cookie: {
          maxAge: 7 * 24 * 60 * 60 * 1000,
          httpOnly: true,
          secure: isProduction,
          sameSite:
            isProduction && process.env.FRONTEND_URL ? "none" : "lax",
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
    if (process.env.FRONTEND_URL) {
      app.use(
        "/graphql",
        cors({
          origin: process.env.FRONTEND_URL,
          credentials: true,
        }),
      );
    }
    app.use(
      "/graphql",
      express.json(),
      expressMiddleware(server, {
        context: async ({ req, res }) =>
          buildContext({ req, res }),
      }),
    );

    // Serve the built frontend from the same origin as the GraphQL API.
    app.use(express.static(frontendDistPath));
    app.use((req, res, next) => {
      if (req.method !== "GET" || !req.accepts("html")) {
        next();
        return;
      }
      res.sendFile(frontendIndexPath, (error) => {
        if (error) {
          next(error);
        }
      });
    });

    // Attach Express to HTTP server
    httpServer.on("request", app);

    // Start listening
    await new Promise((resolve) => {
      httpServer.listen(PORT, resolve);
    });

    console.log(`🚀 Server ready at http://localhost:${PORT}`);
  } catch (error) {
    console.error("Server startup failed:", error);
    process.exit(1);
  }
};

startServer();
