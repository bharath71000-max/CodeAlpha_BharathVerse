require("dotenv").config();
const express = require("express");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const path = require("path");
const db = require("./db");

const app = express();
const PORT = process.env.PORT || 3001;
const JWT_SECRET = process.env.JWT_SECRET || "bv-secret";
const COLORS = ["#4c1d95", "#6d28d9", "#7c3aed", "#8b5cf6"];

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

function auth(req, res, next) {
  const h = req.headers.authorization || "";
  if (!h.startsWith("Bearer ")) return res.status(401).json({ error: "Login required" });
  try { req.user = jwt.verify(h.slice(7), JWT_SECRET); next(); }
  catch { res.status(401).json({ error: "Invalid token" }); }
}

app.post("/api/auth/register", (req, res) => {
  const { username, email, password } = req.body;
  if (!username || !email || !password) return res.status(400).json({ error: "All fields required" });
  const hash = bcrypt.hashSync(password, 10);
  const color = COLORS[Math.floor(Math.random() * COLORS.length)];
  db.run("INSERT INTO users (username,email,password_hash,avatar_color) VALUES (?,?,?,?)",
    [username.trim(), email.trim().toLowerCase(), hash, color], function (err) {
      if (err) return res.status(409).json({ error: "User exists" });
      const user = { id: this.lastID, username: username.trim(), avatar_color: color };
      res.status(201).json({ token: jwt.sign(user, JWT_SECRET, { expiresIn: "7d" }), user });
    });
});

app.post("/api/auth/login", (req, res) => {
  const { email, password } = req.body;
  db.get("SELECT * FROM users WHERE email = ?", [email?.trim().toLowerCase()], (err, u) => {
    if (err || !u || !bcrypt.compareSync(password || "", u.password_hash)) return res.status(401).json({ error: "Invalid login" });
    const user = { id: u.id, username: u.username, avatar_color: u.avatar_color };
    res.json({ token: jwt.sign(user, JWT_SECRET, { expiresIn: "7d" }), user });
  });
});

app.get("/api/signals", (req, res) => {
  let viewerId = 0;
  const h = req.headers.authorization || "";
  if (h.startsWith("Bearer ")) { try { viewerId = jwt.verify(h.slice(7), JWT_SECRET).id; } catch {} }
  const sql = `SELECT s.*, u.username, u.avatar_color,
    (SELECT COUNT(*) FROM likes l WHERE l.signal_id=s.id) AS like_count,
    (SELECT COUNT(*) FROM likes l WHERE l.signal_id=s.id AND l.user_id=?) AS liked_by_me,
    (SELECT COUNT(*) FROM follows f WHERE f.follower_id=? AND f.following_id=s.user_id) AS following
    FROM signals s JOIN users u ON u.id=s.user_id ORDER BY s.id DESC`;
  db.all(sql, [viewerId, viewerId], (err, signals) => {
    if (err) return res.status(500).json({ error: "DB error" });
    db.all("SELECT c.*, u.username FROM comments c JOIN users u ON u.id=c.user_id ORDER BY c.id ASC", (cErr, comments) => {
      if (cErr) return res.status(500).json({ error: "DB error" });
      const map = {};
      for (const c of comments) { (map[c.signal_id] = map[c.signal_id] || []).push(c); }
      res.json(signals.map(s => ({ ...s, comments: map[s.id] || [] })));
    });
  });
});

app.post("/api/signals", auth, (req, res) => {
  const caption = (req.body.caption || "").trim();
  const tag = (req.body.tag || "Signal").trim();
  if (!caption) return res.status(400).json({ error: "Caption required" });
  db.run("INSERT INTO signals (user_id,caption,tag) VALUES (?,?,?)", [req.user.id, caption, tag], function (err) {
    if (err) return res.status(500).json({ error: "Failed" });
    res.status(201).json({ id: this.lastID });
  });
});

app.post("/api/signals/:id/like", auth, (req, res) => {
  const id = Number(req.params.id);
  db.get("SELECT id FROM likes WHERE signal_id=? AND user_id=?", [id, req.user.id], (e, r) => {
    if (r) db.run("DELETE FROM likes WHERE id=?", [r.id], () => res.json({ liked: false }));
    else db.run("INSERT INTO likes (signal_id,user_id) VALUES (?,?)", [id, req.user.id], () => res.json({ liked: true }));
  });
});

app.post("/api/signals/:id/comments", auth, (req, res) => {
  const text = (req.body.text || "").trim();
  if (!text) return res.status(400).json({ error: "Empty" });
  db.run("INSERT INTO comments (signal_id,user_id,text) VALUES (?,?,?)", [Number(req.params.id), req.user.id, text], () => res.status(201).json({ ok: true }));
});

app.post("/api/users/:id/follow", auth, (req, res) => {
  const target = Number(req.params.id);
  if (target === req.user.id) return res.status(400).json({ error: "Self" });
  db.get("SELECT id FROM follows WHERE follower_id=? AND following_id=?", [req.user.id, target], (e, r) => {
    if (r) db.run("DELETE FROM follows WHERE id=?", [r.id], () => res.json({ following: false }));
    else db.run("INSERT INTO follows (follower_id,following_id) VALUES (?,?)", [req.user.id, target], () => res.json({ following: true }));
  });
});

app.listen(PORT, () => console.log("BharathVerse running on http://localhost:" + PORT));
