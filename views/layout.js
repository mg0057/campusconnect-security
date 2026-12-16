// views/layout.js - simple HTML wrapper so every page looks the same
function escapeHtml(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function page(title, body) {
  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>${escapeHtml(title)} - CampusConnect</title>
  <style>
    body { font-family: Arial, sans-serif; max-width: 760px; margin: 30px auto; padding: 0 16px; background: #f4f6fb; }
    header { background: #1f3b73; color: #fff; padding: 14px 18px; border-radius: 6px; }
    header a { color: #fff; margin-right: 14px; text-decoration: none; font-size: 14px; }
    .card { background: #fff; padding: 18px; margin-top: 18px; border-radius: 6px; box-shadow: 0 1px 4px rgba(0,0,0,.1); }
    input { display: block; margin: 6px 0 12px; padding: 8px; width: 100%; box-sizing: border-box; }
    button { padding: 8px 18px; background: #1f3b73; color: #fff; border: 0; border-radius: 4px; cursor: pointer; }
    .bad  { border-left: 6px solid #c0392b; }
    .good { border-left: 6px solid #27ae60; }
    .ok   { color: #27ae60; font-weight: bold; }
    .err  { color: #c0392b; font-weight: bold; }
    code, pre { background: #eef; padding: 6px; display: block; white-space: pre-wrap; word-break: break-all; }
    img { max-width: 200px; border: 1px solid #ccc; }
  </style>
</head>
<body>
  <header>
    <strong>CampusConnect Student Portal</strong><br>
    <a href="/">Home</a>
    <a href="/insecure/login">Insecure Login</a>
    <a href="/secure/login">Secure Login</a>
    <a href="/upload">Profile Picture Upload</a>
  </header>
  ${body}
</body>
</html>`;
}

module.exports = { page, escapeHtml };
