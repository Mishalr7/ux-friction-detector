import dotenv from "dotenv";
dotenv.config();

import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import rateLimit from "express-rate-limit";

import { connectDB } from "./db.js";
import eventsRouter from "./routes/events.js";
import frictionRouter from "./routes/friction.js";
import suggestionsRouter from "./routes/suggestions.js";
import websitesRouter from "./routes/websites.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const app = express();
const PORT = process.env.PORT || 3001;

/*
----------------------------------
Security: Rate Limiting
----------------------------------
*/
const limiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 1000,
  standardHeaders: true,
  legacyHeaders: false
});

app.use("/api", limiter);

/*
----------------------------------
Middleware
----------------------------------
*/
app.use(cors({
  origin: "*"
 }));
app.use(express.json());

/*
----------------------------------
Static Files
----------------------------------
*/

// Tracker script
app.use(
  "/tracker",
  express.static(path.join(__dirname, "../../tracker"))
);

// Demo website
app.use(
  "/demo",
  express.static(path.join(__dirname, "../../demo-site"))
);

/*
----------------------------------
API Routes
----------------------------------
*/

app.use("/api/events", eventsRouter);
app.use("/api/friction", frictionRouter);
app.use("/api/suggestions", suggestionsRouter);
app.use("/api/websites", websitesRouter);

/*
----------------------------------
Health Check
----------------------------------
*/

app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    timestamp: new Date().toISOString()
  });
});

/*
----------------------------------
Start Server
----------------------------------
*/

connectDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error("Failed to connect to MongoDB:", err);
    process.exit(1);
  });
