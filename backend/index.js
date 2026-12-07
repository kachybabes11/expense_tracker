import express from "express";
import http from "http";
import cors from "cors";
import "dotenv/config.js";
import dns from "node:dns"

dns.setServers(["8.8.8.8", "1.1.1.1"])

import { ApolloServer } from "@apollo/server";
import { expressMiddleware } from "@as-integrations/express5";
import { ApolloServerPluginDrainHttpServer } from "@apollo/server/plugin/drainHttpServer";

import mergedResolvers from "./resolvers/index.js";
import mergedTypeDefs from "./typeDefs/index.js";

import {connectDB} from "./db/connectDB.js"

const httpServer = http.createServer();
const app = express();

const server = new ApolloServer({
  typeDefs: mergedTypeDefs,
  resolvers: mergedResolvers,
  plugins: [ApolloServerPluginDrainHttpServer({ httpServer })],
});

await server.start();
app.use(
    '/',
    cors(),
    express.json(),
    expressMiddleware(server, {
        context: async ({ req }) => ({ token: req.headers.token }),
    })
);

await new Promise((resolve) => httpServer.listen({ port: 4000 }, resolve));
await connectDB()
console.log(`🚀 Server ready at http://localhost:4000/`);