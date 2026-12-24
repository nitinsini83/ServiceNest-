
const mongoose = require("mongoose");

const appointmentSchema = new mongoose.Schema(
  {
    // Customer who books the service
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    // Service provider who receives the booking
    provider: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    // Selected service
    service: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Service",
      required: true
    },

    // Save service details at booking time
    serviceTitle: {
      type: String,
      required: true,
      trim: true
    },

    category: {
      type: String,
      required: true
    },

    price: {
      type: Number,
      required: true,
      min: 1
    },

    // Appointment date and time
    appointmentDate: {
      type: Date,
      required: true
    },

    // Customer contact details
    customerPhone: {
      type: String,
      required: true,
      validate: {
        validator: value => /^[0-9]{10}$/.test(value),
        message: "Phone number must contain exactly 10 digits"
      }
    },

    // Customer's home address
    customerAddress: {
      type: String,
      required: true,
      trim: true,
      maxlength: 300
    },

    city: {
      type: String,
      required: true,
      trim: true
    },

    // Customer home coordinates for provider navigation
    latitude: {
      type: Number,
      min: -90,
      max: 90,
      default: null
    },

    longitude: {
      type: Number,
      min: -180,
      max: 180,
      default: null
    },

    // Additional customer instructions
    instructions: {
      type: String,
      trim: true,
      maxlength: 500,
      default: ""
    },

    // Booking status
    status: {
      type: String,
      enum: [
        "pending",
        "accepted",
        "rejected",
        "completed",
        "cancelled"
      ],
      default: "pending"
    }
  },
  { timestamps: true }
);

// Faster booking queries for customers and providers
appointmentSchema.index({ provider: 1, appointmentDate: 1 });
appointmentSchema.index({ customer: 1, createdAt: -1 });

module.exports =
  mongoose.models.Appointment ||
  mongoose.model("Appointment", appointmentSchema);
