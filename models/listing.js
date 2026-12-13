
const mongoose = require("mongoose");

const serviceSchema = new mongoose.Schema(
    {
        provider: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        serviceName: {
            type: String,
            required: true,
            trim: true
        },

        category: {
            type: String,
            required: true,
            enum: [
                "Plumber",
                "Electrician",
                "Carpenter",
                "Painter",
                "AC Repair",
                "Mechanic",
                "Cleaning",
                "Other"
            ]
        },

        description: {
            type: String,
            required: true
        },

        price: {
            type: Number,
            min: 0,
            required: true
        },

        priceType: {
            type: String,
            enum: ["Per Visit", "Per Hour", "Starting From"],
            default: "Per Visit"
        },

        city: {
            type: String,
            required: true,
            trim: true
        },

        serviceArea: [{
            type: String
        }],

        experience: {
            type: Number,
            min: 0,
            default: 0
        },

        isAvailable: {
            type: Boolean,
            default: true
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Service", serviceSchema);
