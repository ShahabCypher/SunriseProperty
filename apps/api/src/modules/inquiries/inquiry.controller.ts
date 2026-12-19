import { asyncHandler } from "../../middleware/errorHandler.ts";
import * as inquiryService from "./inquiry.service.ts";

export const createInquiry = asyncHandler(async (req, res) => {
  await inquiryService.createInquiry(req.body);

  res.status(201).json({
    success: true,
    message: "Thank you! Your message has been received.",
  });
});

export const getInquiries = asyncHandler(async (req, res) => {
  const result = await inquiryService.getInquiries(req.query as Record<string, string | undefined>);

  res.status(200).json({
    success: true,
    message: "Inquiries retrieved successfully",
    data: result,
  });
});

export const updateInquiryStatus = asyncHandler(async (req, res) => {
  const inquiry = await inquiryService.updateInquiryStatus(
    req.params.id,
    req.body.status
  );

  res.status(200).json({
    success: true,
    message: "Inquiry updated successfully",
    data: { inquiry },
  });
});
