require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const path = require("path");
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate");

const session = require("express-session");
const flash = require("connect-flash");
const passport = require("passport");
const LocalStrategy = require("passport-local");

const serviceRouter = require("./routes/service");
const reviewRouter = require("./routes/reviews");
const authRouter = require("./routes/auth");
const appointmentRouter = require("./routes/appointment");

const User = require("./models/user");
const Service = require("./models/service");
const ExpressError = require("./utils/expressError");
const handleMongooseError = require("./utils/mongooseError");

const app = express();
const PORT = process.env.PORT || 3000;
const MONGO_URI = "mongodb://127.0.0.1:27017/ServiceNest";

// EJS configuration
app.engine("ejs", ejsMate);
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// Middleware
app.use(methodOverride("_method"));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// Session
app.use(
  session({
    secret: process.env.SESSION_SECRET || "dev-only-change-this-secret",
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      maxAge: 1000 * 60 * 60 * 24,
      sameSite: "lax",
      secure: false
    }
  })
);

// Flash messages
app.use(flash());

// Passport
app.use(passport.initialize());
app.use(passport.session());

passport.use(new LocalStrategy(User.authenticate()));
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

// Global template variables
app.use(async (req, res, next) => {
  try {
    res.locals.currentUser = req.user;

    // Check whether the logged-in user has created a service
    res.locals.isProvider = false;

    if (req.user) {
      const providerService = await Service.findOne({
        owner: req.user._id
      }).select("_id").lean();

      res.locals.isProvider = Boolean(providerService);
    }

    res.locals.success = req.flash("success");
    res.locals.error = req.flash("error");
    res.locals.warning = req.flash("warning");
    res.locals.info = req.flash("info");

    next();
  } catch (err) {
    next(err);
  }
});

// Home route
app.get("/", (req, res) => {
  return res.redirect("/services");
});

// Routers
app.use("/services", serviceRouter);
app.use("/services", reviewRouter);
app.use("/appointments", appointmentRouter);
app.use("/", authRouter);
app.get("/favicon.ico", (req, res) => {
  res.status(204).end();
});

// 404 handler — must be after all routes


app.get(
  "/.well-known/appspecific/com.chrome.devtools.json",
  (req, res) => {
    res.status(204).end();
  }
);

app.use((req, res, next) => {
  console.log("404 REQUEST:", req.method, req.originalUrl);

  next(new ExpressError(404, `Page not found: ${req.originalUrl}`));
});

// Centralized error handler
app.use((err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }

  const error = handleMongooseError(err);
  let statusCode = error.statusCode || 500;

  if (
    !Number.isInteger(statusCode) ||
    statusCode < 400 ||
    statusCode > 599
  ) {
    statusCode = 500;
  }

  const message =
    statusCode === 500
      ? "Something went wrong. Please try again later."
      : error.message || "Something went wrong.";

  console.error(err);

  return res.status(statusCode).render("error.ejs", {
    message,
    statusCode
  });
});

// Database and server
async function main() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log("Database Connected");

    app.listen(PORT, () => {
      console.log(`Server running at http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error("Database connection failed:", err);
    process.exitCode = 1;
  }
}

main();
