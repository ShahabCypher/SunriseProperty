import express from "express";
import userRoutes from "./users/index.ts";
import propertyRoutes from "./properties/index.ts";
import inquiryRoutes from "./inquiries/index.ts";

const router = express.Router();

router.use("/", userRoutes);
router.use("/properties", propertyRoutes);
router.use("/inquiries", inquiryRoutes);

export default router;
