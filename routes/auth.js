
const express = require("express");
const passport = require("passport");

const router = express.Router();
const authController = require("../controllers/authController");

// SIGNUP
router.get("/signup", authController.renderSignupForm);
router.post("/signup", authController.signup);

// LOGIN
router.get("/login", authController.renderLoginForm);

router.post(
  "/login",
  passport.authenticate("local", {
    failureRedirect: "/login",
    failureFlash: true
  }),
  authController.loginSuccess
);

// LOGOUT
router.post("/logout", authController.logout);

module.exports = router;
