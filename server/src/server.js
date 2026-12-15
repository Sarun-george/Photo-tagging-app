import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import pool from "./db.js";

// Load environment variables
dotenv.config();

// Initialise Express
const app = express();

// Configuration
const PORT = process.env.PORT || 5000;

// Middleware
app.use(express.json());

app.use(
  cors({
    origin:[
      "http://localhost:5173",
      "https://photo-tagging-app-1-bj2a.onrender.com"
    ],
  }),
);


// Health check endpoint
app.get("/api/health", (req, res) => {
  res.status(200).json({
    status: "success",
    message: "API is running successfully",
  });
});

app.get("/api/db-health", async (req, res) => {
  try {
    await pool.query("SELECT 1");
    res.json({ status: "success", message: "Database connected" });
  } catch (error) {
    console.error("Database connection failed:", error.message);
    res.status(500).json({
      status: "error",
      message: "Database connection failed",
    });
  }
});

app.post("/api/validate-guess", async (req, res) => {
  try {
    const { characterId, x, y } = req.body;
    const clickX = x * 1536;
    const clickY = y * 1024;
    const result = await pool.query(
      "SELECT left_ratio, top_ratio, width_ratio, height_ratio FROM character_targets WHERE char_id = $1",
      [characterId]
    );
    const target = result.rows[0];

if (!target) {
  return res.status(404).json({ correct: false });
}

const left = Number(target.left_ratio);
const top = Number(target.top_ratio);
const width = Number(target.width_ratio);
const height = Number(target.height_ratio);

const correct =
  clickX >= left &&
  clickX <= left + width &&
  clickY >= top &&
  clickY <= top + height;
  
res.json({ correct });
  } catch (error) {
    console.error("Error fetching guesses:", error.message);
    res.status(500).json({
      status: "error",
      message: "Could not fetch guesses",
    });
  }
});

app.get("/api/leaderboard", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT id, player_name, duration_seconds FROM leaderboard ORDER BY duration_seconds ASC LIMIT 10"
    );
    res.json(result.rows);
  } catch (error) {
    console.error("Error fetching leaderboard:", error.message);
    res.status(500).json({
      status: "error",
      message: "Could not fetch leaderboard",
    });
  }
});

app.post("/api/leaderboard", async (req, res) => {
  try {
    const { player_name, duration_seconds } = req.body;
    await pool.query(
      "INSERT INTO leaderboard (player_name, duration_seconds) VALUES ($1, $2)",
      [player_name, duration_seconds]
    );
    res.status(201).json({ message: "Leaderboard entry added" });
  } catch (error) {
    console.error("Error adding to leaderboard:", error.message);
    res.status(500).json({
      status: "error",
      message: "Could not add to leaderboard",
    });
  }
});


// Start server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
