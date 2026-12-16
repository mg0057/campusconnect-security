// routes/insecureLogin.js
// ⚠️ INSECURE VERSION - for demonstration in a local test environment ONLY.
// User input is joined directly into the SQL string -> SQL Injection.
const express = require("express");
const db = require("../db");
const { page, escapeHtml } = require("../views/layout");

const router = express.Router();

router.get("/login", (req, res) => {
  res.send(page("Insecure Login", `
    <div class="card bad">
      <h2>Login (INSECURE version)</h2>
      <p>This form builds the SQL query by joining strings.</p>
      <form method="POST" action="/insecure/login">
        Username <input name="username">
        Password <input name="password" type="password">
        <button>Login</button>
      </form>
    </div>`));
});

router.post("/login", (req, res) => {
  const { username = "", password = "" } = req.body;

  // ❌ VULNERABLE: input goes straight into the query text
  const sql =
    "SELECT * FROM users WHERE username = '" + username +
    "' AND password = '" + password + "'";

  console.log("[INSECURE] Query:", sql);

  db.get(sql, (err, user) => {
    const shown = `<p><b>Query that ran:</b></p><code>${escapeHtml(sql)}</code>`;
    if (err) {
      return res.send(page("Error", `<div class="card bad"><p class="err">Database error: ${escapeHtml(err.message)}</p>${shown}</div>`));
    }
    if (user) {
      return res.send(page("Welcome", `
        <div class="card bad">
          <p class="ok">Login successful! Welcome ${escapeHtml(user.full_name)}</p>
          <p>Course: ${escapeHtml(user.course)}</p>
          ${shown}
        </div>`));
    }
    res.send(page("Failed", `<div class="card bad"><p class="err">Invalid username or password</p>${shown}</div>`));
  });
});

module.exports = router;
