import type { Types } from "mongoose";
import Inquiry from "./inquiry.model.ts";
import { AppError } from "../../middleware/errorHandler.ts";
import { matchEveryWord } from "../../middleware/security.ts";

const PUBLIC_FIELDS = [
  "name",
  "email",
  "phone",
  "subject",
  "message",
  "propertyInterest",
  "property",
];

const SEARCH_FIELDS = ["name", "email", "phone", "subject", "message"];

export const createInquiry = async (data: Record<string, unknown>) => {
  const fields: Record<string, unknown> = {};
  for (const key of PUBLIC_FIELDS) {
    if (data[key] !== undefined && data[key] !== "") fields[key] = data[key];
  }
  return Inquiry.create(fields);
};

export const getInquiries = async ({
  page = "1",
  limit = "20",
  status,
  search,
}: Record<string, string | undefined> = {}) => {
  const filter = {
    ...(status && status !== "all" && { status: status as "new" | "handled" }),
    ...(search && { $and: matchEveryWord(search.split(/\s+/), SEARCH_FIELDS) }),
  };
  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));

  const [inquiries, totalCount, newCount] = await Promise.all([
    Inquiry.find(filter)
      .populate("property", "name location.city")
      .sort({ createdAt: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum),
    Inquiry.countDocuments(filter),
    Inquiry.countDocuments({ status: "new" }),
  ]);

  const totalPages = Math.ceil(totalCount / limitNum);
  return {
    inquiries,
    newCount,
    pagination: {
      currentPage: pageNum,
      totalPages,
      totalCount,
      hasNextPage: pageNum < totalPages,
      hasPrevPage: pageNum > 1,
    },
  };
};

export const updateInquiryStatus = async (id: string | Types.ObjectId, status: string) => {
  const inquiry = await Inquiry.findByIdAndUpdate(
    id,
    { status },
    { new: true, runValidators: true },
  );
  if (!inquiry) {
    throw new AppError("Inquiry not found", 404);
  }
  return inquiry;
};
