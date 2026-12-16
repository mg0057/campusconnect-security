// routes/secureLogin.js
// ✅ SECURE VERSION - uses a parameterized (prepared) query.
const express = require("express");
const db = require("../db");
const { page, escapeHtml } = require("../views/layout");

const router = express.Router();

router.get("/login", (req, res) => {
  res.send(page("Secure Login", `
    <div class="card good">
      <h2>Login (SECURE version)</h2>
      <p>This form uses a parameterized query with ? placeholders.</p>
      <form method="POST" action="/secure/login">
        Username <input name="username" required maxlength="50">
        Password <input name="password" type="password" required maxlength="100">
        <button>Login</button>
      </form>
    </div>`));
});

router.post("/login", (req, res) => {
  const { username = "", password = "" } = req.body;

  // Basic input validation
  if (typeof username !== "string" || typeof password !== "string" ||
      username.length === 0 || password.length === 0 ||
      username.length > 50 || password.length > 100) {
    return res.status(400).send(page("Failed", `<div class="card good"><p class="err">Please enter a valid username and password.</p></div>`));
  }

  // ✅ SAFE: the query text is fixed. Values are sent separately.
  const sql = "SELECT * FROM users WHERE username = ? AND password = ?";
  const values = [username, password];

  console.log("[SECURE] Query:", sql, "| Values:", values);

  db.get(sql, values, (err, user) => {
    const shown = `<p><b>Query that ran:</b></p><code>${escapeHtml(sql)}</code>
      <p><b>Values sent separately:</b></p><code>${escapeHtml(JSON.stringify(values))}</code>`;
    if (err) {
      // Do not show database details to the user in the secure version
      console.error(err);
      return res.status(500).send(page("Error", `<div class="card good"><p class="err">Something went wrong. Please try again.</p></div>`));
    }
    if (user) {
      return res.send(page("Welcome", `
        <div class="card good">
          <p class="ok">Login successful! Welcome ${escapeHtml(user.full_name)}</p>
          <p>Course: ${escapeHtml(user.course)}</p>
          ${shown}
        </div>`));
    }
    res.status(401).send(page("Failed", `<div class="card good"><p class="err">Invalid username or password</p>${shown}</div>`));
  });
});

module.exports = router;
