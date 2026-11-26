
import { CLOUDINARY_CONFIG } from "./config.js";

export async function uploadProductImage(file) {
    if (!file) {
        throw new Error("Please select an image.");
    }

    if (!file.type.startsWith("image/")) {
        throw new Error("Only image files are allowed.");
    }

    // Maximum image size: 5 MB
    if (file.size > 5 * 1024 * 1024) {
        throw new Error("Image size must be less than 5 MB.");
    }

    const formData = new FormData();

    formData.append("file", file);
    formData.append(
        "upload_preset",
        CLOUDINARY_CONFIG.uploadPreset
    );

    const url = `https://api.cloudinary.com/v1_1/${CLOUDINARY_CONFIG.cloudName}/image/upload`;

    const response = await fetch(url, {
        method: "POST",
        body: formData
    });

    const result = await response.json();

    if (!response.ok) {
        throw new Error(
            result.error?.message || "Image upload failed."
        );
    }

    return result.secure_url;
}
