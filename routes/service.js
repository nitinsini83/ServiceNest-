
const express = require("express");
const mongoose = require("mongoose");
const router = express.Router();

const Service = require("../models/service");
const wrapAsync = require("../utils/wrapAsync");
const ExpressError = require("../utils/expressError");
const serviceController = require("../controllers/serviceController");

const isLoggedIn = require("../middleware/isLoggedIn");

const {
    uploadServiceImages
} = require("../middleware/storage");

// Ownership middleware
const isOwner = wrapAsync(async (req, res, next) => {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
        throw new ExpressError(400, "Invalid service ID");
    }

    const service = await Service.findById(id);

    if (!service) {
        throw new ExpressError(404, "Service not found");
    }

    if (!service.owner || !service.owner.equals(req.user._id)) {
        req.flash("error", "You are not allowed to modify this service.");
        return res.redirect(`/services/${id}`);
    }

    next();
});
// EXPLORE SERVICES ON MAP
router.get(
    "/map",
    wrapAsync(serviceController.map)
);

// ALL SERVICES
router.route("/")
    .get(wrapAsync(serviceController.index))
    .post(
    isLoggedIn,
    uploadServiceImages,
    wrapAsync(serviceController.create)
);


// NEW SERVICE FORM
router.get(
    "/new",
    isLoggedIn,
    wrapAsync(serviceController.renderNewForm)
);

// MY SERVICES
router.get(
    "/my-services",
    isLoggedIn,
    wrapAsync(serviceController.myServices)
);

// EDIT SERVICE FORM
router.get(
    "/:id/edit",
    isLoggedIn,
    isOwner,
    wrapAsync(serviceController.renderEditForm)
);

// SHOW, UPDATE AND DELETE
router.route("/:id")
    .get(
        wrapAsync(serviceController.show)
    )
    .put(
        isLoggedIn,
        isOwner,
        uploadServiceImages,
        wrapAsync(serviceController.update)
    )
    .delete(
        isLoggedIn,
        isOwner,
        wrapAsync(serviceController.destroy)
    );

module.exports = router;
