
const mongoose = require("mongoose");
const passportLocalMongoose = require("passport-local-mongoose");

const plugin =
  typeof passportLocalMongoose === "function"
    ? passportLocalMongoose
    : passportLocalMongoose.default;

const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },

  profileImage: {
    url: {
      type: String,
      default: ""
    },
    filename: {
      type: String,
      default: ""
    }
  }

}, { timestamps: true });

userSchema.plugin(plugin);

module.exports =
  mongoose.models.User || mongoose.model("User", userSchema);
