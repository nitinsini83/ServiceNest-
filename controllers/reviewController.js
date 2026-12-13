
const mongoose = require("mongoose");
const Service = require("../models/service");
const Review = require("../models/review");
const ExpressError = require("../utils/expressError");

// CREATE REVIEW
module.exports.create = async (req, res) => {
  const { id } = req.params;

  if (!mongoose.isValidObjectId(id)) {
    throw new ExpressError(400, "Invalid service ID");
  }

  const service = await Service.findById(id);

  if (!service) {
    throw new ExpressError(404, "Service not found");
  }

  const reviewData = req.body.review || {};
  const comment = reviewData.comment;
  const numericRating = Number(reviewData.rating);

  if (typeof comment !== "string" || !comment.trim()) {
    throw new ExpressError(400, "Review comment is required");
  }

  if (
    !Number.isInteger(numericRating) ||
    numericRating < 1 ||
    numericRating > 5
  ) {
    throw new ExpressError(400, "Rating must be between 1 and 5");
  }

 const allowedTags = [
  "On time",
  "Professional",
  "Fair price",
  "Clean work",
  "Friendly"
];

const submittedTags = Array.isArray(reviewData.tags)
  ? reviewData.tags
  : reviewData.tags
    ? [reviewData.tags]
    : [];

const tags = [...new Set(submittedTags)]
  .filter(tag => allowedTags.includes(tag));

const review = new Review({
  comment: comment.trim(),
  rating: numericRating,
  author: req.user._id,
  tags
});

  await review.save();

  service.reviews.push(review._id);
  await service.save();

  req.flash("success", "Review added successfully!");
  return res.redirect(`/services/${id}`);
};

// DELETE REVIEW
module.exports.destroy = async (req, res) => {
  const { id, reviewId } = req.params;

  if (
    !mongoose.isValidObjectId(id) ||
    !mongoose.isValidObjectId(reviewId)
  ) {
    throw new ExpressError(400, "Invalid service or review ID");
  }

  const service = await Service.findById(id);

  if (!service) {
    throw new ExpressError(404, "Service not found");
  }

  const review = await Review.findById(reviewId);

  if (
    !review ||
    !service.reviews.some(
      (item) => item.toString() === reviewId
    )
  ) {
    throw new ExpressError(404, "Review not found for this service");
  }

  // Only the review author can delete it
  if (
    !review.author ||
    review.author.toString() !== req.user._id.toString()
  ) {
    throw new ExpressError(
      403,
      "You are not allowed to delete this review"
    );
  }

  await Review.findByIdAndDelete(reviewId);

  service.reviews.pull(reviewId);
  await service.save();

  req.flash("success", "Review deleted successfully!");
  return res.redirect(`/services/${id}`);
};
