
const mongoose = require("mongoose");
const Service = require("../models/service");
const ExpressError = require("../utils/expressError");
const cloudinary = require("../config/cloudinary");

const {
    uploadToCloudinary
} = require("../middleware/storage");

// Helper: upload images to Cloudinary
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
        // Clean up images already uploaded in this operation
        await Promise.allSettled(
            uploadedImages.map((image) =>
                cloudinary.uploader.destroy(image.filename)
            )
        );

        throw error;
    }
};

// Helper: delete Cloudinary images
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

    const images = await uploadImages(req.files || []);

    try {
        const service = new Service(serviceData);

        service.owner = req.user._id;
        service.images = images;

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

    // Maximum 5 images in total
    if (existingImages.length + files.length > 5) {
        throw new ExpressError(
            400,
            "A service can have a maximum of 5 images."
        );
    }

    const newImages = await uploadImages(files);

    try {
        // Update only allowed fields
        const allowedFields = [
            "name",
            "category",
            "title",
            "description",
            "price",
            "city",
            "phone",
            "experience",
            "available"
        ];

        allowedFields.forEach((field) => {
            if (req.body.service[field] !== undefined) {
                service[field] = req.body.service[field];
            }
        });

        // Add new images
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

    // Delete associated Cloudinary images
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
