
const mongoose = require("mongoose");
const Service = require("../models/service");
const User = require("../models/user");
const initData = require("./data");

const MONGO_URI = "mongodb://127.0.0.1:27017/ServiceNest";

async function initDB() {
    try {
        await mongoose.connect(MONGO_URI);
        console.log("MongoDB Connected");

        const user = await User.findOne({ username: "nitinsaini" });

        if (!user) {
            throw new Error("User nitinsaini not found!");
        }

        console.log("Found user:", user.username);
        console.log("Owner ID:", user._id);

        const servicesWithOwner = initData.data.map((service) => ({
            ...service,
            owner: user._id
        }));

        console.log("First service owner:", servicesWithOwner[0].owner);

        const allowedCategories = Service.schema.path("category").enumValues;

const invalidServices = servicesWithOwner.filter(
  (service) => !allowedCategories.includes(service.category)
);

if (invalidServices.length > 0) {
  console.log("Invalid categories found:");

  invalidServices.forEach((service) => {
    console.log(
      `Title: ${service.title}, Category: "${service.category}"`
    );
  });

  throw new Error("Some service categories are invalid.");
}


        await Service.deleteMany({});
        await Service.insertMany(servicesWithOwner);

        console.log("Sample services inserted successfully!");
        console.log(`${servicesWithOwner.length} services added.`);

    } catch (err) {
        console.error("Initialization failed:", err.message);
    } finally {
        await mongoose.disconnect();
    }
}

initDB();
