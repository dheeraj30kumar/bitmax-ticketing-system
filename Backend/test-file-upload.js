import dotenv from "dotenv";
dotenv.config();

import uploadFile from "./src/service/email/fileUpload.js";

const testUpload = async () => {
    // TEST 1: Valid PNG upload
    try {
        const pngBuffer = Buffer.from(
            "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/S5sAAAAASUVORK5CYII=",
            "base64"
        );

        const result = await uploadFile(
            pngBuffer,
            "test-image.png",
            "image/png"
        );

        console.log("File uploaded successfully:");
        console.log(result);

    } catch (error) {
        console.error("Upload test failed:", error.message);
    }

    // TEST 2: Invalid file rejection
    try {
        const invalidBuffer = Buffer.from("This is not an image");

        await uploadFile(
            invalidBuffer,
            "malicious.exe",
            "application/octet-stream"
        );

    } catch (error) {
        console.log(
            "Invalid file rejected successfully:",
            error.message
        );
    }
};

testUpload();