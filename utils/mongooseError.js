
const ExpressError = require("./expressError");

const handleMongooseError = (err) => {
  // Invalid MongoDB ObjectId / Cast Error
  if (err.name === "CastError") {
    return new ExpressError(400, "Invalid ID format");
  }

  // Schema validation errors
  if (err.name === "ValidationError") {
    const messages = Object.values(err.errors)
      .map((error) => error.message)
      .join(", ");

    return new ExpressError(400, messages);
  }

  // Duplicate unique field error
  if (err.code === 11000) {
    return new ExpressError(409, "This value already exists");
  }

  return err;
};

module.exports = handleMongooseError;
