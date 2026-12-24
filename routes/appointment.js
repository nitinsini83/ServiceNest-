
const express = require("express");
const router = express.Router();

const appointmentController = require("../controllers/appointmentController");
const wrapAsync = require("../utils/wrapAsync");
const isLoggedIn = require("../middleware/isLoggedIn");

// Customer routes
router.get(
  "/new/:serviceId",
  isLoggedIn,
  wrapAsync(appointmentController.renderBookingForm)
);

router.post(
  "/:serviceId",
  isLoggedIn,
  wrapAsync(appointmentController.createBooking)
);

router.get(
  "/my-bookings",
  isLoggedIn,
  wrapAsync(appointmentController.myBookings)
);

// Provider routes
router.get(
  "/provider",
  isLoggedIn,
  wrapAsync(appointmentController.providerBookings)
);

router.get(
  "/:id/directions",
  isLoggedIn,
  wrapAsync(appointmentController.getDirections)
);

router.patch(
  "/:id/status",
  isLoggedIn,
  wrapAsync(appointmentController.updateStatus)
);




module.exports = router;
