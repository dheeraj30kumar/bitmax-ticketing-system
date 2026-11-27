import multer from "multer";

const allowedTypes = [
    "image/jpeg",
    "image/png",
    "application/pdf"
];

const upload = multer({
    storage: multer.memoryStorage(),

    limits: {
        fileSize: 5 * 1024 * 1024,
        files: 5
    },

    fileFilter: (req, file, cb) => {
        if (!allowedTypes.includes(file.mimetype)) {
            return cb(
                new Error("Only JPEG, PNG and PDF files are allowed")
            );
        }

        cb(null, true);
    }
});

export default upload;