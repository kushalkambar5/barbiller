import { Hono } from "hono";
import { serve } from "@hono/node-server";
import { cors } from "hono/cors";
import * as dotenv from "dotenv";

import shopsRouter from "./routes/shops";
import productsRouter from "./routes/products";
import globalProductsRouter from "./routes/global-products";
import billsRouter from "./routes/bills";
import pendingProductsRouter from "./routes/pending-products";
import uploadRouter from "./routes/upload";
import adminRouter from "./routes/admin";
import staffRouter from "./routes/staff";
import analyticsRouter from "./routes/analytics";

dotenv.config({ override: true });

const app = new Hono();

// Enable CORS
app.use(
  "/api/*",
  cors({
    origin: "*",
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowHeaders: ["Content-Type", "Authorization"],
  })
);

// Mount Router Endpoints
app.route("/api/shops", shopsRouter);
app.route("/api", productsRouter); // handles /shops/:shopId/products nested paths
app.route("/api/global-products", globalProductsRouter);
app.route("/api", billsRouter); // handles /shops/:shopId/bills nested paths
app.route("/api/pending-products", pendingProductsRouter);
app.route("/api/upload", uploadRouter);
app.route("/api/admin", adminRouter);
app.route("/api", staffRouter); // handles /shops/:shopId/members nested paths
app.route("/api", analyticsRouter); // handles /shops/:shopId/analytics nested paths

// Root Hello Health check
app.get("/", (c) => {
  return c.text("BarBiller Hono Node Backend is running!");
});

const port = process.env.PORT ? parseInt(process.env.PORT) : 3000;
console.log(`Server is running on port ${port}`);

serve({
  fetch: app.fetch,
  port,
});
// Reload trigger

