import express from "express";
import http from "http";
import cors from "cors";
import "dotenv/config.js";
import dns from "node:dns"

dns.setServers(["8.8.8.8", "1.1.1.1"]);

import passport from "passport";
import session from "express-session";
import connectMongo from "connect-mongo";

import { ApolloServer } from "@apollo/server";
import { expressMiddleware } from "@as-integrations/express5";
import { buildContext } from "graphql-passport";
import { ApolloServerPluginDrainHttpServer } from "@apollo/server/plugin/drainHttpServer";

import mergedResolvers from "./resolvers/index.js";
import mergedTypeDefs from "./typeDefs/index.js";

import {connectDB} from "./db/connectDB.js"
import {passportConfig} from "./passport/passport.config.js"

passportConfig();

const httpServer = http.createServer();
const app = express();

const MongoStore = connectMongo(session);

const store = new MongoStore({
  mongoUrl: process.env.MONGO_URI,
  collectionName: "sessions",
});

store.on("error", (err) => console.error(err));

app.use(
  session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
      httpOnly: true,
    },
    store: store,
  }),
);

app.use(passport.initialize());
app.use(passport.session());

const server = new ApolloServer({
  typeDefs: mergedTypeDefs,
  resolvers: mergedResolvers,
  plugins: [ApolloServerPluginDrainHttpServer({ httpServer })],
});

await server.start();
app.use(
    '/',
    cors({
        origin: process.env.FRONTEND_URL,
        credentials: true,
    }),
    express.json(),
    expressMiddleware(server, {
        context: async ({ req, res }) => buildContext({ req, res }),
    })
);

await new Promise((resolve) => httpServer.listen({ port: 4000 }, resolve));
await connectDB()
console.log(`🚀 Server ready at http://localhost:4000/`);