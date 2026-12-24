
const mongoose = require("mongoose");
const Service = require("../models/service");
const Appointment = require("../models/appointment");
const ExpressError = require("../utils/expressError");

// GET: Render customer booking form
module.exports.renderBookingForm = async (req, res) => {
  const { serviceId } = req.params;

  if (!mongoose.isValidObjectId(serviceId)) {
    throw new ExpressError(400, "Invalid service ID");
  }

  const service = await Service.findById(serviceId).populate("owner", "username");

  if (!service) {
    throw new ExpressError(404, "Service not found");
  }

  if (!service.available) {
    req.flash("error", "This service is currently unavailable.");
    return res.redirect(`/services/${serviceId}`);
  }

  if (service.owner._id.equals(req.user._id)) {
    req.flash("error", "You cannot book your own service.");
    return res.redirect(`/services/${serviceId}`);
  }

  res.render("appointments/new", { service });
};

// POST: Create customer booking request
module.exports.createBooking = async (req, res) => {
  const { serviceId } = req.params;
  const { appointment } = req.body;

  if (!mongoose.isValidObjectId(serviceId)) {
    throw new ExpressError(400, "Invalid service ID");
  }

  if (!appointment || typeof appointment !== "object") {
    throw new ExpressError(400, "Please provide booking details.");
  }

  const service = await Service.findById(serviceId);

  if (!service) {
    throw new ExpressError(404, "Service not found");
  }

  if (!service.available) {
    req.flash("error", "This service is currently unavailable.");
    return res.redirect(`/services/${serviceId}`);
  }

  if (service.owner.equals(req.user._id)) {
    throw new ExpressError(403, "You cannot book your own service.");
  }

  const {
    appointmentDate,
    customerPhone,
    customerAddress,
    city,
    instructions
  } = appointment;

  if (!/^[0-9]{10}$/.test(String(customerPhone || "").trim())) {
    throw new ExpressError(400, "Enter a valid 10-digit mobile number.");
  }

  if (!customerAddress || !String(customerAddress).trim()) {
    throw new ExpressError(400, "Customer home address is required.");
  }

  if (!city || !String(city).trim()) {
    throw new ExpressError(400, "City is required.");
  }

  if (String(customerAddress).length > 300) {
    throw new ExpressError(400, "Address cannot exceed 300 characters.");
  }

  if (String(instructions || "").length > 500) {
    throw new ExpressError(400, "Instructions cannot exceed 500 characters.");
  }

  const selectedDate = new Date(appointmentDate);

  if (
    !appointmentDate ||
    Number.isNaN(selectedDate.getTime()) ||
    selectedDate <= new Date()
  ) {
    throw new ExpressError(400, "Please select a future appointment date and time.");
  }

  // Geocode the customer's home address for future provider navigation.
  // If geocoding fails, the booking is still saved without coordinates.
  let latitude = null;
  let longitude = null;

  if (process.env.MAPBOX_TOKEN) {
    try {
      const fullAddress = `${customerAddress}, ${city}, India`;
      const encodedAddress = encodeURIComponent(fullAddress);

      const response = await fetch(
        `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodedAddress}.json?access_token=${process.env.MAPBOX_TOKEN}&limit=1&country=IN`
      );

      if (response.ok) {
        const data = await response.json();

        if (data.features && data.features.length > 0) {
          const [lng, lat] = data.features[0].center;

          if (
            Number.isFinite(lat) &&
            Number.isFinite(lng) &&
            lat >= -90 && lat <= 90 &&
            lng >= -180 && lng <= 180
          ) {
            latitude = lat;
            longitude = lng;
          }
        }
      }
    } catch (error) {
      console.error("Customer address geocoding failed:", error.message);
    }
  }

  const newAppointment = new Appointment({
    customer: req.user._id,
    provider: service.owner,
    service: service._id,
    serviceTitle: service.title,
    category: service.category,
    price: service.price,
    appointmentDate: selectedDate,
    customerPhone: String(customerPhone).trim(),
    customerAddress: String(customerAddress).trim(),
    city: String(city).trim(),
    latitude,
    longitude,
    instructions: String(instructions || "").trim(),
    status: "pending"
  });

  await newAppointment.save();

  req.flash(
    "success",
    "Booking request submitted! Wait for the provider to confirm."
  );

  res.redirect("/appointments/my-bookings");
};

// GET: Customer's bookings
module.exports.myBookings = async (req, res) => {
  const appointments = await Appointment.find({
    customer: req.user._id
  })
    .populate("provider", "username email")
    .sort({ createdAt: -1 });

  res.render("appointments/customer", { appointments });
};

// GET: Provider's incoming bookings
module.exports.providerBookings = async (req, res) => {
  const appointments = await Appointment.find({
    provider: req.user._id
  })
    .populate("customer", "username email")
    .populate("service", "title category")
    .sort({ appointmentDate: 1 });

  res.render("appointments/provider", { appointments });
};

// PATCH: Provider updates booking status
module.exports.updateStatus = async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  if (!mongoose.isValidObjectId(id)) {
    throw new ExpressError(400, "Invalid appointment ID");
  }

  const allowedStatuses = ["accepted", "rejected", "completed"];

  if (!allowedStatuses.includes(status)) {
    throw new ExpressError(400, "Invalid appointment status.");
  }

  const appointment = await Appointment.findById(id);

  if (!appointment) {
    throw new ExpressError(404, "Appointment not found");
  }

  if (!appointment.provider.equals(req.user._id)) {
    throw new ExpressError(403, "You are not allowed to update this booking.");
  }

  if (appointment.status !== "pending" && appointment.status !== "accepted") {
    throw new ExpressError(400, "This booking can no longer be updated.");
  }

  if (status === "completed" && appointment.status !== "accepted") {
    throw new ExpressError(400, "Only accepted bookings can be completed.");
  }

  if (
    (status === "accepted" || status === "rejected") &&
    appointment.status !== "pending"
  ) {
    throw new ExpressError(400, "Only pending bookings can be accepted or rejected.");
  }

  appointment.status = status;
  await appointment.save();

  req.flash("success", `Booking ${status} successfully.`);
  res.redirect("/appointments/provider");
};

// GET: Provider navigation to customer's home
module.exports.getDirections = async (req, res) => {
  const { id } = req.params;

  if (!mongoose.isValidObjectId(id)) {
    throw new ExpressError(400, "Invalid appointment ID.");
  }

  const appointment = await Appointment.findById(id)
    .populate("customer", "username")
    .populate("service", "title category");

  if (!appointment) {
    throw new ExpressError(404, "Appointment not found.");
  }

  // Only the assigned provider can access this destination.
  if (!appointment.provider.equals(req.user._id)) {
    throw new ExpressError(
      403,
      "You are not authorized to access this customer's location."
    );
  }

  // Navigation is available only for accepted appointments.
  if (appointment.status !== "accepted") {
    throw new ExpressError(
      403,
      "Directions are available only for accepted appointments."
    );
  }

  const hasCoordinates =
    Number.isFinite(appointment.latitude) &&
    Number.isFinite(appointment.longitude);

  res.render("appointments/directions", {
    appointment,
    mapboxToken: process.env.MAPBOX_TOKEN || "",
    hasCoordinates
  });
};
