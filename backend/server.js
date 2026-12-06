const express = require("express");
const cors = require("cors");
const path = require("path");
const { Pool } = require("pg");

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

async function initDb() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS items (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      date TEXT NOT NULL,
      "warrantyMonths" INTEGER NOT NULL,
      owner TEXT NOT NULL
    )
  `);
}

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "../frontend")));

app.use("/api", (req, res, next) => {
  const id = req.get("x-owner");
  if (!id || id.length < 10 || id.length > 100) {
    return res.status(400).json({ error: "Missing owner id" });
  }
  req.owner = id;
  next();
});

app.get("/api/items", async (req, res) => {
  try {
    const r = await pool.query(
      'SELECT id, name, date, "warrantyMonths" FROM items WHERE owner = $1 ORDER BY id',
      [req.owner]
    );
    res.json(r.rows);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Server error" });
  }
});

app.post("/api/items", async (req, res) => {
  const name = String(req.body.name || "").trim().slice(0, 80);
  const date = String(req.body.date || "");
  const warrantyMonths = Number(req.body.warrantyMonths);
  if (!name || !/^\d{4}-\d{2}-\d{2}$/.test(date) || !(warrantyMonths >= 1 && warrantyMonths <= 120)) {
    return res.status(400).json({ error: "Invalid item" });
  }
  try {
    const r = await pool.query(
      'INSERT INTO items (name, date, "warrantyMonths", owner) VALUES ($1, $2, $3, $4) RETURNING id',
      [name, date, warrantyMonths, req.owner]
    );
    res.status(201).json({ id: r.rows[0].id, name, date, warrantyMonths });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Server error" });
  }
});

app.delete("/api/items/:id", async (req, res) => {
  try {
    await pool.query("DELETE FROM items WHERE id = $1 AND owner = $2", [Number(req.params.id), req.owner]);
    res.json({ ok: true });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Server error" });
  }
});

const PORT = process.env.PORT || 3000;
initDb()
  .then(() => app.listen(PORT, () => console.log("Server running on port " + PORT)))
  .catch(e => console.error("Database connection failed:", e.message));