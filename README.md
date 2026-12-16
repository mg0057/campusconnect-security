# CampusConnect Student Portal – Security Assignment #2 (CLO-2)

**Name:** Mehak Gul  **Roll No:** 23FA-033-ST
**Course:** Advanced Web Engineering (SED312)
**Department of Software Engineering, UIT University Karachi**

In this project I made a small version of the CampusConnect Student Portal using Node.js and Express.js. Then I added two security controls to it:

1. **Login protection** against SQL Injection, using parameterized (prepared) queries with SQLite
2. **Profile picture upload protection**, using Multer and file validation

The whole project runs only on my own computer (`localhost`), which is my local test environment.

---

## How to Run

```bash
npm install
npm start
```

Then open **http://localhost:3000** in the browser.

Test accounts:

| Username | Password |
|----------|----------|
| mehak    | mehak123 |
| maha     | maha123  |

---

## Project Structure

```
campusconnect-security/
├── app.js                  # Main Express server
├── db.js                   # SQLite database + test accounts
├── routes/
│   ├── insecureLogin.js    # ❌ Insecure login (input joined into SQL)
│   ├── secureLogin.js      # ✅ Secure login (parameterized query)
│   └── upload.js           # ✅ Secure upload with Multer
├── views/layout.js         # HTML page template + escapeHtml()
├── uploads_private/        # Uploaded pictures are saved here (NOT public)
├── test-files/             # Files I used to test the upload
└── screenshots/            # My testing screenshots
```

---

# Part A – Security Measures & Tools

## Q1. Selecting Security Measures

### Measure 1: Parameterized (Prepared) Queries

- **Purpose:** It keeps the SQL command and the user's input apart. I write the query first with `?` marks, and the user's values are given to the database separately.
- **Risk it protects against:** **SQL Injection.** If the input is joined into the query, an attacker can type SQL code in the form, for example `' OR '1'='1' --`. The database will run it as a command. The attacker can then log in without a password, or see or delete student records.
- **Where I use it in CampusConnect:** Anywhere the app reads from or writes to the database: login, profile update, course registration and student information. In this project I used it in `routes/secureLogin.js`.

### Measure 2: Multer with File Validation

- **Purpose:** Multer is an Express middleware that receives uploaded files. With rules added to it, I decide which file types are allowed, how big a file can be, what name it gets, and where it is saved.
- **Risk it protects against:** **Unsafe file upload.** Without rules, a person can upload a script file, a fake image with harmful code inside, or a very big file to fill the server's disk. A file name like `../../app.js` can even replace a server file (path traversal).
- **Where I use it in CampusConnect:** On the **profile picture upload** page. In this project it is in `routes/upload.js`.

## Q2. Applying Security Controls

### a) Protecting the Login – Parameterized Query

How I set it up:

```js
const sql = "SELECT * FROM users WHERE username = ? AND password = ?";
db.get(sql, [username, password], callback);
```

- The SQL text is always the same. The SQLite driver fills the `?` marks.
- Whatever the user types is used **only as a value**. It can never become part of the command.
- I also check that the username and password are not empty and not too long.
- If there is a database error, the user only sees a general message, not the database details.

(For a real website I would also save passwords as **bcrypt** hashes and add **rate limiting** with `express-rate-limit` to stop password guessing.)

### b) Securing File Uploads – Multer settings

| Control | How I set it up |
|---|---|
| Only JPG/PNG | `fileFilter` checks the MIME type (`image/jpeg`, `image/png`) **and** the file extension (`.jpg`, `.jpeg`, `.png`) |
| Size limit | `limits: { fileSize: 2 * 1024 * 1024 }`, so the maximum is **2 MB**, and only 1 file at a time |
| Unique name | `filename` makes a new name from `Date.now()` + `crypto.randomUUID()`. The student's original file name is never used |
| Private storage | Files are saved in `uploads_private/`, which is not a public folder. A picture can only be opened through the route `/profile-picture/:name`, and that route only accepts names made by my app |
| Content check (extra) | After upload, I read the first bytes of the file ("magic numbers") to check it is really a PNG/JPG. If it is fake, it is deleted |

---

# Part B – Practical Implementation

## Task 1 – Protect the Login System (SQL Injection)

### Insecure implementation (`routes/insecureLogin.js`)

```js
const sql =
  "SELECT * FROM users WHERE username = '" + username +
  "' AND password = '" + password + "'";
db.get(sql, callback);
```

**Attack I tested:** username `' OR '1'='1' --` and password `x`.

The query becomes:

```sql
SELECT * FROM users WHERE username = '' OR '1'='1' --' AND password = 'x'
```

`'1'='1'` is always true, and `--` makes the password check a comment, so the database ignores it. **Result: I was logged in as Mehak Gul without the correct password.**

### Applied security measure

Parameterized / prepared query with `?` placeholders.

### Secure implementation (`routes/secureLogin.js`)

```js
const sql = "SELECT * FROM users WHERE username = ? AND password = ?";
db.get(sql, [username, password], callback);
```

### Testing results

| Test | Input | Insecure login | Secure login |
|---|---|---|---|
| Normal login | `mehak` / `mehak123` | ✅ Success | ✅ Success |
| SQL Injection | `' OR '1'='1' --` / `x` | ⚠️ **Logged in (attack worked)** | ❌ **Rejected (attack blocked)** |

### Screenshots

**1. Insecure login – normal input**
![Insecure normal login](screenshots/1-insecure-normal-login.png)

**2. Insecure login – SQL Injection attack WORKS (logged in without password)**
![Insecure SQL injection](screenshots/2-insecure-sql-injection-success.png)

**3. Secure login – normal input still works**
![Secure normal login](screenshots/3-secure-normal-login.png)

**4. Secure login – same attack is BLOCKED**
![Secure SQL injection blocked](screenshots/4-secure-sql-injection-blocked.png)

**5. Server terminal – insecure vs secure queries**
![Terminal queries](screenshots/10-terminal-queries.png)

### How the measure protects the application

In the secure version, the database first gets a fixed query with `?` marks. My input is sent separately and is placed in the query only as a value. So `' OR '1'='1' --` is just searched as a strange username, and nobody has that username, so login fails. The attacker's text can't change the query's meaning. Normal students can still log in, so the app keeps working after the fix.

**Simple example:** It is like a form with fixed boxes. Whatever I write in the "name" box stays a name. It can never become an instruction.

---

## Task 2 – Protect the File Upload Functionality

### Implementation (`routes/upload.js`)

```js
const upload = multer({
  storage,                                          // unique name + private folder
  fileFilter,                                       // only JPG/PNG
  limits: { fileSize: 2 * 1024 * 1024, files: 1 }   // 2 MB maximum
});
```

### Testing results

| Test file (in `test-files/`) | Result |
|---|---|
| `valid-photo.png` (valid image) | ✅ Uploaded and saved with a unique name |
| `notes.pdf` (wrong type) | ❌ Rejected: "Only JPG and PNG images are allowed." |
| `big-photo.jpg` (about 2.5 MB) | ❌ Rejected: "file is larger than 2 MB." |
| `fake-image.png` (code renamed to .png) | ❌ Rejected: "file content is not a real JPG/PNG image." |

### Screenshots

**Valid image upload – successful**
![Valid upload](screenshots/5-valid-upload.png)

**Unsupported file type (PDF) – rejected**
![Invalid type](screenshots/6-invalid-type-rejected.png)

**Oversized file (over 2 MB) – rejected**
![Oversized](screenshots/7-oversized-rejected.png)

**Fake image (code renamed to .png) – rejected**
![Fake image](screenshots/8-fake-image-rejected.png)

**File saved privately with a unique name**
![Private folder](screenshots/9-uploads-private-folder.png)

### How the controls protect the application

- **Type check:** stops scripts and other dangerous files from being uploaded.
- **Size limit:** stops very big files that could fill the disk or slow down the server.
- **Unique names:** one student's file can't replace another's, and tricky names like `../../app.js` can't be used.
- **Private storage:** nobody can open or run uploaded files directly from a public URL. They are only sent through one controlled route.
- **Content check:** catches files that only pretend to be images because their extension was changed.

**Simple example:** It is like a notice board with a guard. The guard only accepts photos, only normal size, puts his own label on each one, and keeps them in a locked cabinet instead of on an open wall.
