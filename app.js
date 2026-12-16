// app.js - CampusConnect Student Portal (security demo)
const express = require("express");
const { page } = require("./views/layout");

const app = express();
const PORT = 3000;

app.use(express.urlencoded({ extended: false }));

app.get("/", (req, res) => {
  res.send(page("Home", `
    <div class="card">
      <h2>CampusConnect Security Demo</h2>
      <p>Test accounts: <b>mehak / mehak123</b> and <b>maha / maha123</b></p>
      <ul>
        <li><a href="/insecure/login">Task 1 - Insecure login (SQL Injection possible)</a></li>
        <li><a href="/secure/login">Task 1 - Secure login (parameterized query)</a></li>
        <li><a href="/upload">Task 2 - Secure profile picture upload (Multer)</a></li>
      </ul>
    </div>`));
});

app.use("/insecure", require("./routes/insecureLogin"));
app.use("/secure", require("./routes/secureLogin"));
app.use("/", require("./routes/upload"));

// Listen only on localhost (local test environment)
app.listen(PORT, "127.0.0.1", () => {
  console.log(`CampusConnect running at http://localhost:${PORT}`);
});
