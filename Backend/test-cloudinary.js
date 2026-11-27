import dotenv from "dotenv";
dotenv.config();

import cloudinary from "./src/config/cloudinary.js";

console.log("Environment cloud name:", process.env.CLOUDINARY_CLOUD_NAME?.trim());
console.log("Configured cloud name:", cloudinary.config().cloud_name);

const testConnection = async () => {
    try {
        const result = await cloudinary.api.ping();
        console.log("Cloudinary connection successful:", result);
    } catch (error) {
        console.log("Error name:", error?.name);
        console.log("Error message:", error?.message);
        console.log("HTTP status:", error?.http_code);
        console.log("Full error:", error);
    }
};

testConnection();