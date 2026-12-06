const express = require("express");
const cors = require("cors");
const path = require("path");
const { DatabaseSync } = require("node:sqlite");

const db = new DatabaseSync(path.join(__dirname, "proofvault.db"));
db.exec(`
  CREATE TABLE IF NOT EXISTS items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    date TEXT NOT NULL,
    warrantyMonths INTEGER NOT NULL
  )
`);

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "../frontend")));

app.get("/api/items", (req, res) => {
  res.json(db.prepare("SELECT * FROM items").all());
});

app.post("/api/items", (req, res) => {
  const { name, date, warrantyMonths } = req.body;
  const r = db
    .prepare("INSERT INTO items (name, date, warrantyMonths) VALUES (?, ?, ?)")
    .run(name, date, warrantyMonths);
  res.status(201).json({ id: Number(r.lastInsertRowid), name, date, warrantyMonths });
});

app.delete("/api/items/:id", (req, res) => {
  db.prepare("DELETE FROM items WHERE id = ?").run(Number(req.params.id));
  res.json({ ok: true });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log("Server running on port " + PORT));