const express = require("express");
const session = require("express-session");
const cookieParser = require("cookie-parser");
const path = require("path");
const { error } = require("console");

const app = express();

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Session setup
app.use(session({
  secret: "mySecretKey123", // change in production
  resave: false,
  saveUninitialized: false,
  // cookie: { maxAge: 1000 * 60 * 5 } // 5 min expiry
}));

// Apply no-cache headers globally (before routes!)
app.use((req, res, next) => {
  res.set("Cache-Control", "no-store, no-cache, must-revalidate, private");
  res.set("Pragma", "no-cache");
  res.set("Expires", "-1");
  next();
});

// Set EJS
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// Hardcoded credentials
const USERNAME = "admin";
const PASSWORD = "admin@123";

// Routes
app.get("/", (req, res) => {
  if (req.session.user) {
    return res.redirect("/home");
  }
  res.render("login", { error: null });
});

app.post("/login", (req, res) => {
  const { username, password } = req.body;
  let error = "Invalid username or password"

  if (username === USERNAME && password === PASSWORD) {
    req.session.user = username; // store session
    return res.redirect("/home");
  }
  if (username !== USERNAME) {
    error = "Invalid username"
  }

  if (password !== PASSWORD) {
    error = "Invalid password"
  }

  if(username !== USERNAME && password !== PASSWORD) {
    error = "Invalid username or password"
  }

  res.render("login", { error, uname: username});
});

app.get("/home", (req, res) => {
  if (!req.session.user) {
    return res.redirect("/");
  }
  res.render("home", { user: req.session.user });
});


app.post("/logout", (req, res) => {
  req.session.destroy(err => {
    if (err) return res.send("Error while logging out");
    res.clearCookie("connect.sid"); // remove cookie
    res.redirect("/");
  });
});

app.listen(3000, () => {
  console.log("✅ Server running on http://localhost:3000");
});
