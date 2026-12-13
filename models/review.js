
const mongoose = require("mongoose");

const reviewSchema = new mongoose.Schema(
  {
    comment: {
      type: String,
      required: [true, "Review comment is required"],
      trim: true,
      minlength: [3, "Review must be at least 3 characters"],
      maxlength: [1000, "Review cannot exceed 1000 characters"]
    },

    rating: {
      type: Number,
      required: [true, "Please select a rating"],
      min: [1, "Rating must be at least 1 star"],
      max: [5, "Rating cannot exceed 5 stars"],
      validate: {
        validator: Number.isInteger,
        message: "Rating must be a whole number from 1 to 5"
      }
    },

    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Reviewer is required"]
    },
    tags: {
  type: [{
    type: String,
    enum: [
      "On time",
      "Professional",
      "Fair price",
      "Clean work",
      "Friendly"
    ]
  }],
  default: []
}
  },
  { timestamps: true }
);

module.exports = mongoose.model("Review", reviewSchema);
