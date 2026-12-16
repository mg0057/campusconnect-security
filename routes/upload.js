// routes/upload.js
// ✅ SECURE profile picture upload using Multer
const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const crypto = require("crypto");
const { page, escapeHtml } = require("../views/layout");

const router = express.Router();

// 4) Files are stored OUTSIDE the public folder (not directly reachable by URL)
const UPLOAD_DIR = path.join(__dirname, "..", "uploads_private");
if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR);

// 1) Only these types are allowed
const ALLOWED_TYPES = {
  "image/jpeg": [".jpg", ".jpeg"],
  "image/png": [".png"],
};

// 2) File-size limit: 2 MB
const MAX_SIZE = 2 * 1024 * 1024;

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOAD_DIR),
  // 3) Controlled, unique filename - the original name is NOT used
  filename: (req, file, cb) => {
    const ext = file.mimetype === "image/png" ? ".png" : ".jpg";
    const uniqueName = Date.now() + "-" + crypto.randomUUID() + ext;
    cb(null, uniqueName);
  },
});

// 1) Check BOTH the MIME type and the file extension
function fileFilter(req, file, cb) {
  const ext = path.extname(file.originalname).toLowerCase();
  const allowedExts = ALLOWED_TYPES[file.mimetype];
  if (allowedExts && allowedExts.includes(ext)) {
    cb(null, true);
  } else {
    const err = new Error("Only JPG and PNG images are allowed.");
    err.code = "INVALID_FILE_TYPE";
    cb(err);
  }
}

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: MAX_SIZE, files: 1 },
});

// Extra check: read the first bytes ("magic numbers") to confirm it is a real image
function isRealImage(filePath) {
  const buf = Buffer.alloc(8);
  const fd = fs.openSync(filePath, "r");
  fs.readSync(fd, buf, 0, 8, 0);
  fs.closeSync(fd);
  const isPng = buf.slice(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
  const isJpg = buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  return isPng || isJpg;
}

function uploadForm(message = "") {
  return page("Upload", `
    <div class="card good">
      <h2>Upload Profile Picture</h2>
      <p>Allowed: JPG / PNG only. Maximum size: 2 MB.</p>
      ${message}
      <form method="POST" action="/upload" enctype="multipart/form-data">
        <input type="file" name="profilePic" required>
        <button>Upload</button>
      </form>
    </div>`);
}

router.get("/upload", (req, res) => res.send(uploadForm()));

router.post("/upload", (req, res) => {
  upload.single("profilePic")(req, res, (err) => {
    if (err) {
      let msg = "Upload failed.";
      if (err.code === "LIMIT_FILE_SIZE") msg = "Upload rejected: file is larger than 2 MB.";
      else if (err.code === "INVALID_FILE_TYPE") msg = "Upload rejected: " + err.message;
      console.log("[UPLOAD REJECTED]", err.code, "-", msg);
      return res.status(400).send(uploadForm(`<p class="err">${escapeHtml(msg)}</p>`));
    }
    if (!req.file) {
      return res.status(400).send(uploadForm(`<p class="err">Please choose a file.</p>`));
    }

    // Content check - delete the file if it is not really an image
    if (!isRealImage(req.file.path)) {
      fs.unlinkSync(req.file.path);
      console.log("[UPLOAD REJECTED] Fake image (content does not match)");
      return res.status(400).send(uploadForm(`<p class="err">Upload rejected: file content is not a real JPG/PNG image.</p>`));
    }

    console.log("[UPLOAD OK]", req.file.originalname, "->", req.file.filename, `(${req.file.size} bytes)`);
    res.send(uploadForm(`
      <p class="ok">Upload successful!</p>
      <p>Original name: ${escapeHtml(req.file.originalname)}<br>
         Saved as: <b>${escapeHtml(req.file.filename)}</b><br>
         Size: ${req.file.size} bytes</p>
      <img src="/profile-picture/${encodeURIComponent(req.file.filename)}" alt="profile picture">`));
  });
});

// Files are only given out through this controlled route (not a public folder)
router.get("/profile-picture/:name", (req, res) => {
  const name = req.params.name;
  // Only accept our own filename pattern - blocks "../" path traversal
  if (!/^\d+-[0-9a-f-]{36}\.(jpg|png)$/.test(name)) {
    return res.status(400).send("Invalid file name");
  }
  const filePath = path.join(UPLOAD_DIR, name);
  if (!fs.existsSync(filePath)) return res.status(404).send("Not found");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.sendFile(filePath);
});

module.exports = router;
