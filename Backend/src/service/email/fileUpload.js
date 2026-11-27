import cloudinary from "../../config/cloudinary.js";
import { Readable } from "node:stream";
import path from "node:path";

const MAX_FILE_SIZE = 5 * 1024 * 1024;

const ALLOWED_TYPES = {
    "image/jpeg": (buffer) =>
        buffer[0] === 0xff &&
        buffer[1] === 0xd8 &&
        buffer[2] === 0xff,

    "image/png": (buffer) =>
        buffer.subarray(0, 8).equals(
            Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
        ),

    "application/pdf": (buffer) =>
        buffer.subarray(0, 5).toString() === "%PDF-"
};

const uploadFile = (fileBuffer, fileName, mimeType) => {
    return new Promise((resolve, reject) => {
        try {
            if (!Buffer.isBuffer(fileBuffer) || fileBuffer.length === 0) {
                throw new Error("Invalid or empty file");
            }

            if (fileBuffer.length > MAX_FILE_SIZE) {
                throw new Error("File size cannot exceed 5 MB");
            }

            const validateSignature = ALLOWED_TYPES[mimeType];

            if (!validateSignature) {
                throw new Error("File type is not allowed");
            }

            if (!validateSignature(fileBuffer)) {
                throw new Error("File content does not match its file type");
            }

            const safeFileName = path
                .basename(fileName || "attachment")
                .replace(/[^\w.-]/g, "_")
                .slice(0, 100);

            const resourceType =
                mimeType === "application/pdf" ? "raw" : "image";

            const uploadStream = cloudinary.uploader.upload_stream(
                {
                    folder: "bitmax/ticket-attachments",
                    resource_type: resourceType,
                    use_filename: false,
                    unique_filename: true
                },
                (error, result) => {
                    if (error) {
                        return reject(error);
                    }

                    resolve({
                        fileName: safeFileName,
                        fileUrl: result.secure_url,
                        mimeType,
                        fileSize: result.bytes,
                        publicId: result.public_id,
                        resourceType
                    });
                }
            );

            Readable.from(fileBuffer).pipe(uploadStream);

        } catch (error) {
            reject(error);
        }
    });
};

// DELETE CLOUDINARY FILE
export const deleteUploadedFile = async (publicId, resourceType) => {
    if (!publicId) return;

    return cloudinary.uploader.destroy(publicId, {
        resource_type: resourceType
    });
};

export default uploadFile;