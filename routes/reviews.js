
const express = require("express");
const router = express.Router();

const wrapAsync = require("../utils/wrapAsync");
const reviewController = require("../controllers/reviewController");

// Check login
const isLoggedIn = (req, res, next) => {
  if (!req.isAuthenticated()) {
    req.flash("error", "Please log in first.");
    return res.redirect("/login");
  }

  next();
};


router.route("/:id/reviews")
  .post(
    isLoggedIn,
    wrapAsync(reviewController.create)
  );

router.route("/:id/reviews/:reviewId")
  .delete(
    isLoggedIn,
    wrapAsync(reviewController.destroy)
  );

module.exports = router;
