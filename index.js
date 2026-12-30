require("dotenv").config();
const express = require("express");
const passport = require("passport");
const GoogleStrategy = require("passport-google-oauth20").Strategy;
const session = require("express-session");
const helmet = require("helmet");
const axios = require("axios");
const path = require("path");
const rateLimiter = require("./middleware/rateLimiter");
const errorHandler = require("./middleware/errorHandler");

const app = express();
const PORT = process.env.PORT || 3000;

// Security Middleware
app.use(helmet());

// Serve static files
app.use(express.static(path.join(__dirname, "public")));

// Body parser
app.use(express.json());

// Session config
app.use(
  session({
    secret: process.env.SESSION_SECRET || "default_secret",
    resave: false,
    saveUninitialized: true,
    cookie: { secure: false }, // Set to true if using HTTPS
  })
);

// Passport config
app.use(passport.initialize());
app.use(passport.session());

passport.serializeUser((user, done) => {
  done(null, user);
});

passport.deserializeUser((obj, done) => {
  done(null, obj);
});

// Configure Google Strategy only if credentials are present
if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
  passport.use(
    new GoogleStrategy(
      {
        clientID: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        callbackURL: `http://localhost:${PORT}/auth/google/callback`,
      },
      (accessToken, refreshToken, profile, done) => {
        // In a real app, you'd save the user to the database here
        return done(null, profile);
      }
    )
  );
}

// Routes

// OAuth Routes
app.get("/auth/google", (req, res, next) => {
  if (!process.env.GOOGLE_CLIENT_ID) {
    return res
      .status(500)
      .json({ error: "Google OAuth credentials not configured" });
  }
  passport.authenticate("google", { scope: ["profile", "email"] })(
    req,
    res,
    next
  );
});

app.get(
  "/auth/google/callback",
  passport.authenticate("google", { failureRedirect: "/" }),
  (req, res) => {
    // Successful authentication, redirect.
    res.redirect(
      "/?loggedIn=true&name=" + encodeURIComponent(req.user.displayName)
    );
  }
);

// External API Route with Rate Limiting
app.get("/api/external-data", rateLimiter, async (req, res, next) => {
  try {
    const response = await axios.get(
      "https://jsonplaceholder.typicode.com/posts"
    );
    // Send back a subset of data for brevity
    res.json({
      source: "JSONPlaceholder",
      data: response.data.slice(0, 10),
    });
  } catch (error) {
    next(error);
  }
});

// Centralized Error Handling
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
