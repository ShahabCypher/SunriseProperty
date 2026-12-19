import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import { AppError } from "./errorHandler.ts";

// Images are added by URL now. This folder only holds files uploaded before that,
// which are still served from /api/uploads and removed on permanent delete.

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const uploadsDir = path.join(__dirname, "../../uploads/properties");

// Delete a legacy uploaded image from local storage
export const deleteFromLocal = async (filename: string) => {
  try {
    const safeFilename = path.basename(filename);
    const filePath = path.join(uploadsDir, safeFilename);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
    return { result: "ok" };
  } catch (error) {
    console.error("Error deleting local file:", error);
    throw new AppError("Failed to delete image", 500);
  }
};

export const ensureUploadsDir = () => {
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }
};
