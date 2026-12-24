
const mongoose = require("mongoose");
const Service = require("../models/service");
const ExpressError = require("../utils/expressError");
const cloudinary = require("../config/cloudinary");

const {
    uploadToCloudinary
} = require("../middleware/storage");

// GEOCODING HELPER: Convert address into coordinates using Mapbox
const geocodeServiceLocation = async (address, city) => {
    const fullAddress = [address, city, "India"]
        .filter(Boolean)
        .join(", ")
        .trim();

    // No location provided
    if (!address && !city) {
        return {
            latitude: null,
            longitude: null
        };
    }

    const token = process.env.MAPBOX_TOKEN;

    if (!token) {
        throw new ExpressError(
            500,
            "Mapbox token is not configured on the server."
        );
    }

    const params = new URLSearchParams({
        access_token: token,
        country: "IN",
        limit: "1",
        types: "address,place,locality,postcode"
    });

    const url =
        `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(fullAddress)}.json?${params}`;

    const response = await fetch(url);

    if (!response.ok) {
        throw new ExpressError(
            502,
            "Unable to contact the location service. Please try again."
        );
    }

    const data = await response.json();

    if (!data.features || data.features.length === 0) {
        throw new ExpressError(
            400,
            "Location not found. Please enter a valid address or city."
        );
    }

    // Mapbox returns coordinates as [longitude, latitude]
    const [longitude, latitude] = data.features[0].center;

    return {
        latitude,
        longitude
    };
};


// HELPER: Upload images to Cloudinary
const uploadImages = async (files = []) => {
    const uploadedImages = [];

    try {
        for (const file of files) {
            const result = await uploadToCloudinary(
                file,
                "ServiceNest/services"
            );

            uploadedImages.push({
                url: result.secure_url,
                filename: result.public_id
            });
        }

        return uploadedImages;

    } catch (error) {
        await Promise.allSettled(
            uploadedImages.map((image) =>
                cloudinary.uploader.destroy(image.filename)
            )
        );

        throw error;
    }
};


// HELPER: Delete Cloudinary images
const removeCloudinaryImages = async (images = []) => {
    await Promise.allSettled(
        images.map((image) =>
            cloudinary.uploader.destroy(image.filename)
        )
    );
};


// GET ALL SERVICES + SEARCH
module.exports.index = async (req, res) => {
    const search = String(req.query.search || "").trim();

    let filter = {};

    if (search) {
        const safeSearch = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        const searchRegex = new RegExp(safeSearch, "i");

        filter = {
            $or: [
                { title: searchRegex },
                { category: searchRegex },
                { name: searchRegex },
                { city: searchRegex }
            ]
        };
    }

    const services = await Service.find(filter).sort({
        createdAt: -1
    });

    res.render("service/index.ejs", {
        services,
        allServices: services,
        searchQuery: search
    });
};


// CREATE SERVICE
module.exports.create = async (req, res) => {
    const { service: serviceData } = req.body;

    if (!serviceData) {
        throw new ExpressError(400, "Service form data is missing");
    }

    // Get real coordinates before uploading images
    const location = await geocodeServiceLocation(
        serviceData.address,
        serviceData.city
    );

    const images = await uploadImages(req.files || []);

    try {
        const service = new Service(serviceData);

        service.owner = req.user._id;
        service.images = images;

        service.latitude = location.latitude;
        service.longitude = location.longitude;

        await service.save();

        req.flash("success", "Service created successfully!");
        return res.redirect("/services");

    } catch (error) {
        await removeCloudinaryImages(images);
        throw error;
    }
};


// MY SERVICES
module.exports.myServices = async (req, res) => {
    const services = await Service.find({
        owner: req.user._id
    });

    res.render("service/my-services.ejs", { services });
};


// SHOW ONE SERVICE
module.exports.show = async (req, res) => {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
        throw new ExpressError(400, "Invalid service ID");
    }

    const service = await Service.findById(id).populate({
        path: "reviews",
        populate: {
            path: "author",
            select: "username"
        }
    });

    if (!service) {
        throw new ExpressError(404, "Service not found");
    }

    res.render("service/show.ejs", { service });
};


// UPDATE SERVICE
module.exports.update = async (req, res) => {
    const { id } = req.params;

    const service = await Service.findById(id);

    if (!service) {
        throw new ExpressError(404, "Service not found");
    }

    if (!req.body.service) {
        throw new ExpressError(400, "Service form data is missing");
    }

    const files = req.files || [];
    const existingImages = service.images || [];

    if (existingImages.length + files.length > 5) {
        throw new ExpressError(
            400,
            "A service can have a maximum of 5 images."
        );
    }

    const newImages = await uploadImages(files);

    try {
        const allowedFields = [
            "name",
            "category",
            "title",
            "description",
            "price",
            "city",
            "address",
            "phone",
            "experience",
            "available"
        ];

        allowedFields.forEach((field) => {
            if (req.body.service[field] !== undefined) {
                service[field] = req.body.service[field];
            }
        });

        // Re-geocode when the address or city changes
        if (
            req.body.service.address !== undefined ||
            req.body.service.city !== undefined
        ) {
            const location = await geocodeServiceLocation(
                service.address,
                service.city
            );

            service.latitude = location.latitude;
            service.longitude = location.longitude;
        }

        service.images.push(...newImages);

        await service.save();

        req.flash("success", "Service updated successfully!");
        return res.redirect(`/services/${service._id}`);

    } catch (error) {
        await removeCloudinaryImages(newImages);
        throw error;
    }
};


// DELETE SERVICE
module.exports.destroy = async (req, res) => {
    const { id } = req.params;

    const service = await Service.findById(id);

    if (!service) {
        throw new ExpressError(404, "Service not found");
    }

    await Service.findByIdAndDelete(id);

    await removeCloudinaryImages(service.images || []);

    req.flash("success", "Service deleted successfully!");
    return res.redirect("/services");
};


// RENDER NEW SERVICE FORM
module.exports.renderNewForm = (req, res) => {
    res.render("service/new.ejs");
};


// RENDER EDIT SERVICE FORM
module.exports.renderEditForm = async (req, res) => {
    const { id } = req.params;

    const service = await Service.findById(id);

    if (!service) {
        throw new ExpressError(404, "Service not found");
    }

    res.render("service/edit.ejs", { service });
};


// RENDER MAP PAGE
module.exports.map = async (req, res) => {
    const services = await Service.find({}).sort({
        createdAt: -1
    });

    res.render("service/map.ejs", {
        services,
        mapboxToken: process.env.MAPBOX_TOKEN
    });
};
