/**
 * RAG Pipeline Server
 */
import "dotenv/config"; // Must be first!
import "reflect-metadata";
import express from "express";
import path from "path";
import { fileURLToPath } from "url";

import apiRoutes from "./routes/index.js";
import { AppDataSource, initializeDatabase } from "./config/database.js";
import { initializeCollection } from "./services/vector/vectorStoreService.js";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// CORS
app.use((req, res, next) => {
  res.header("Access-Control-Allow-Origin", "*");
  res.header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
  res.header("Access-Control-Allow-Headers", "Content-Type, Authorization");
  if (req.method === "OPTIONS") return res.sendStatus(200);
  next();
});

// Static files
app.use(express.static(path.join(__dirname, "../public")));

// API routes
app.use("/api", apiRoutes);

// Home page
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "../public/index.html"));
});

// Error handling
app.use(notFoundHandler);
app.use(errorHandler);

/**
 * Start server
 */
async function startServer() {
  try {
    console.log("\n🚀 Starting RAG Pipeline...\n");

    await initializeDatabase();
    await initializeCollection();
    console.log("✓ ChromaDB connected\n");

    app.listen(PORT, () => {
      console.log("═".repeat(45));
      console.log(`  RAG Server: http://localhost:${PORT}`);
      console.log(`  API:        http://localhost:${PORT}/api`);
      console.log("═".repeat(45));
      console.log("\n✓ Ready to accept requests\n");
    });
  } catch (error) {
    console.error("\n✗ Startup failed:", error.message);
    console.error("\nChecklist:");
    console.error("  1. Run: npm run docker:up");
    console.error("  2. Check .env file");
    console.error("  3. Verify OPENAI_API_KEY\n");
    process.exit(1);
  }
}

// Graceful shutdown
const shutdown = async (signal) => {
  console.log(`\n${signal} received, shutting down...`);
  await AppDataSource.destroy();
  process.exit(0);
};

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));

startServer();
