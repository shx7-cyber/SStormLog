import express from "express";
import serverless from "serverless-http";
import { registerRoutes } from "../server/routes";
import { createServer } from "http";

const app = express();
const httpServer = createServer(app);

app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// Initialize routes
// We use a lazy initialization pattern to handle the async registration
let serverlessHandler: any;

export const handler = async (event: any, context: any) => {
  if (!serverlessHandler) {
    await registerRoutes(httpServer, app);
    serverlessHandler = serverless(app);
  }
  return serverlessHandler(event, context);
};
