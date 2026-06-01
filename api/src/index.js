const cors = require("cors");
const crypto = require("crypto");
const express = require("express");
const pool = require("./db/postgres");
const jwt = require("jsonwebtoken");
const auth = require("./middleware/auth");

const app = express();

// -------------------- Middleware --------------------
app.use(
  cors({
    origin: "http://localhost:5173",
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

app.use(express.json());

// -------------------- Role Middleware --------------------
const requireRole = (role) => {
  return (req, res, next) => {
    if (!req.user || req.user.role !== role) {
      return res.status(403).json({ error: "Forbidden: insufficient privileges" });
    }
    next();
  };
};

// -------------------- Health --------------------
app.get("/health", async (req, res) => {
  try {
    const r = await pool.query("SELECT 1");
    res.json({ ok: true, db: "postgres", result: r.rows });
  } catch (err) {
    console.error("HEALTH CHECK ERROR:", err);
    res.status(500).json({ ok: false, error: "Database unavailable" });
  }
});


// -------------------- Register --------------------
app.post("/register", async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password)
    return res.status(400).json({ error: "Missing fields" });

  const id = crypto.randomUUID();
  const hash = Buffer.from(password).toString("base64");

  await pool.query(
    "INSERT INTO users (id, email, password_hash, role) VALUES ($1,$2,$3,'USER')",
    [id, email, hash]
  );

  res.json({ id, email, role: "USER" });
});

// -------------------- Login --------------------
app.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: "Missing fields" });
    }

    const result = await pool.query(
      "SELECT id, password_hash, role FROM users WHERE email = $1",
      [email]
    );

    if (result.rowCount === 0) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    const user = result.rows[0];

    const hash = Buffer.from(password).toString("base64");
    if (hash !== user.password_hash) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET is not defined");
    }

    const token = jwt.sign(
      { user_id: user.id, email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "2h" }
    );

    return res.json({ token });
  } catch (err) {
    console.error("LOGIN ERROR:", err);
    return res.status(500).json({ error: "Server error" });
  }
});

// -------------------- Me --------------------
app.get("/me", auth, async (req, res) => {
  const result = await pool.query(
    "SELECT id, email, role FROM users WHERE id = $1",
    [req.user.user_id]
  );

  res.json(result.rows[0]);
});

// ==================== ADMIN ONLY ====================

// -------------------- Create Election --------------------
// -------------------- Create Election (ADMIN) --------------------
app.post("/elections", auth, requireRole("ADMIN"), async (req, res) => {
  try {
    const { title, starts_at, ends_at } = req.body;

    if (!title || !starts_at || !ends_at) {
      return res.status(400).json({ error: "Missing fields" });
    }

    if (new Date(starts_at) >= new Date(ends_at)) {
      return res.status(400).json({ error: "Invalid election time range" });
    }

    const id = crypto.randomUUID();

    await pool.query(
      `
      INSERT INTO elections (id, title, start_time, end_time, created_by)
      VALUES ($1, $2, $3, $4, $5)
      `,
      [id, title, starts_at, ends_at, req.user.user_id]
    );

    res.json({ election_id: id });
  } catch (err) {
    console.error("CREATE ELECTION ERROR:", err);
    res.status(500).json({ error: "Server error" });
  }
});

// -------------------- Add Candidates --------------------
app.post("/elections/:id/candidates", auth, requireRole("ADMIN"), async (req, res) => {
  const electionId = req.params.id;
  const { candidates } = req.body;

  if (!Array.isArray(candidates) || candidates.length === 0)
    return res.status(400).json({ error: "Candidates required" });

  const inserted = [];

  for (const name of candidates) {
    const id = crypto.randomUUID();
    await pool.query(
      "INSERT INTO candidates (id, election_id, name) VALUES ($1,$2,$3)",
      [id, electionId, name]
    );
    inserted.push({ id, name });
  }

  res.json({ election_id: electionId, candidates: inserted });
});

// ==================== USERS ====================

// -------------------- List Elections --------------------
app.get("/elections", auth, async (req, res) => {
  const result = await pool.query(
    "SELECT id, title, start_time, end_time FROM elections ORDER BY start_time DESC"
  );
  res.json(result.rows);
});

// -------------------- List Candidates --------------------
app.get("/elections/:id/candidates", auth, async (req, res) => {
  const result = await pool.query(
    "SELECT id, name FROM candidates WHERE election_id = $1",
    [req.params.id]
  );
  res.json({ election_id: req.params.id, candidates: result.rows });
});

// -------------------- Vote --------------------
app.post("/vote", auth, async (req, res) => {
  try {
    const { election_id, candidate_id } = req.body;
    const voter_id = req.user.user_id;

    if (!election_id || !candidate_id) {
      return res.status(400).json({ error: "Missing fields" });
    }

    const existing = await pool.query(
      "SELECT 1 FROM votes WHERE voter_id = $1 AND election_id = $2",
      [voter_id, election_id]
    );

    if (existing.rowCount > 0) {
      return res.status(400).json({ error: "Already voted" });
    }

    const id = crypto.randomUUID(); // 🔥 THIS WAS MISSING

    await pool.query(
      `
      INSERT INTO votes (id, voter_id, election_id, candidate_id)
      VALUES ($1, $2, $3, $4)
      `,
      [id, voter_id, election_id, candidate_id]
    );

    res.json({ status: "vote recorded" });
  } catch (err) {
    console.error("VOTE ERROR:", err);
    res.status(500).json({ error: "Server error" });
  }
});


// -------------------- Results --------------------
app.get("/elections/:id/results", auth, async (req, res) => {
  const result = await pool.query(
    `
    SELECT c.name, COUNT(v.user_id) AS votes
    FROM candidates c
    LEFT JOIN votes v ON c.id = v.candidate_id
    WHERE c.election_id = $1
    GROUP BY c.name
    ORDER BY votes DESC
    `,
    [req.params.id]
  );

  res.json({ election_id: req.params.id, results: result.rows });
});

// -------------------- Server --------------------
app.listen(3000, () => {
  console.log("API running on port 3000");
});
