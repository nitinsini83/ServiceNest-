
const multer = require("multer");
const cloudinary = require("../config/cloudinary");

const storage = multer.memoryStorage();

const upload = multer({
    storage,
    limits: {
  fileSize: 10 * 1024 * 1024,
  files: 5
},
    fileFilter: (req, file, cb) => {
        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp"
        ];

        if (allowedTypes.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error("Only JPG, PNG and WEBP images are allowed."));
        }
    }
});

// Upload buffer directly to Cloudinary
const uploadToCloudinary = (file, folder) => {
    return new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
            {
                folder,
                resource_type: "image"
            },
            (error, result) => {
                if (error) return reject(error);
                resolve(result);
            }
        );

        stream.end(file.buffer);
    });
};

const uploadServiceImages = upload.array("images", 5);

const uploadProfileImage = upload.single("profileImage");

module.exports = {
    uploadServiceImages,
    uploadProfileImage,
    uploadToCloudinary
};
