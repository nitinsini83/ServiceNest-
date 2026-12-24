
const mongoose = require("mongoose");

const serviceSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Provider name is required"],
      trim: true,
      minlength: [2, "Name must be at least 2 characters"],
      maxlength: [50, "Name cannot exceed 50 characters"]
    },

    locationType: {
    type: String,
    enum: ["address-matched", "demo"],
    default: "address-matched"
    },

    category: {
      type: String,
      enum: [
        "Plumber",
        "Electrician",
        "Carpenter",
        "Painter",
        "AC Repair",
        "House Cleaning",
        "Appliance Repair",
        "Pest Control",
        "Gardener",
        "Home Tutor",
        "Laundry",
        "Other"
      ],
      required: true
    },

    title: {
      type: String,
      required: [true, "Service title is required"],
      trim: true,
      minlength: [5, "Title must be at least 5 characters"],
      maxlength: [100, "Title cannot exceed 100 characters"]
    },

    description: {
      type: String,
      trim: true,
      maxlength: [1000, "Description cannot exceed 1000 characters"],
      default: ""
    },

    price: {
      type: Number,
      required: [true, "Service price is required"],
      min: [1, "Price must be at least ₹1"],
      max: [1000000, "Price cannot exceed ₹10,00,000"],
      validate: {
        validator: Number.isInteger,
        message: "Price must be a whole number"
      }
    },

    city: {
      type: String,
      trim: true,
      maxlength: [100, "City name cannot exceed 100 characters"],
      default: ""
    },

    // New field: Provider's complete service address
    address: {
      type: String,
      trim: true,
      maxlength: [300, "Address cannot exceed 300 characters"],
      default: ""
    },

    // New field: Geographic latitude from Mapbox
    latitude: {
      type: Number,
      min: -90,
      max: 90,
      default: null
    },

    // New field: Geographic longitude from Mapbox
    longitude: {
      type: Number,
      min: -180,
      max: 180,
      default: null
    },

    phone: {
      type: String,
      trim: true,
      validate: {
        validator: function (value) {
          return !value || /^[0-9]{10}$/.test(value);
        },
        message: "Phone number must contain exactly 10 digits"
      },
      default: ""
    },

    experience: {
      type: Number,
      min: [0, "Experience cannot be negative"],
      max: [100, "Experience cannot exceed 100 years"],
      validate: {
        validator: function (value) {
          return value == null || Number.isInteger(value);
        },
        message: "Experience must be a whole number"
      }
    },

    rating: {
      type: Number,
      default: 0,
      min: [0, "Rating cannot be less than 0"],
      max: [5, "Rating cannot exceed 5"]
    },

    available: {
      type: Boolean,
      default: true
    },

    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    reviews: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Review"
      }
    ],

    images: [
      {
        url: {
          type: String,
          required: true
        },
        filename: {
          type: String,
          required: true
        }
      }
    ]
  },
  { timestamps: true }
);

module.exports =
  mongoose.models.Service ||
  mongoose.model("Service", serviceSchema);
