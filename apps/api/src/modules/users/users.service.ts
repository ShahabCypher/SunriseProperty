import type { Types } from "mongoose";
import User, { type UserRole } from "./users.model.ts";
import { AppError } from "../../middleware/errorHandler.ts";
import { escapeRegex } from "../../middleware/security.ts";

type Id = string | Types.ObjectId;
type MongoFilter = Record<string, unknown>;
export type UserQuery = Record<string, string | undefined>;

const ALLOWED_USER_SORT_FIELDS = new Set([
  "createdAt",
  "name",
  "email",
  "role",
  "lastLogin",
]);

// Get all users with filtering, pagination, and search
export const getAllUsers = async (queryParams: UserQuery) => {
  const {
    page = "1",
    limit = "10",
    search,
    role,
    isActive,
    sortBy = "createdAt",
    sortOrder = "desc",
  } = queryParams;

  // Build filter object
  const filter: MongoFilter = {};

  if (role) {
    filter.role = role;
  }

  if (isActive !== undefined) {
    filter.isActive = isActive === "true";
  }

  // Build search query
  if (search) {
    const safeSearch = escapeRegex(search);
    filter.$or = [
      { name: { $regex: safeSearch, $options: "i" } },
      { email: { $regex: safeSearch, $options: "i" } },
    ];
  }

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 10));
  const skip = (pageNum - 1) * limitNum;

  // Build sort object
  const sortField = ALLOWED_USER_SORT_FIELDS.has(sortBy) ? sortBy : "createdAt";
  const sort: Record<string, 1 | -1> = {
    [sortField]: sortOrder === "desc" ? -1 : 1,
  };

  try {
    // Execute query with aggregation for better performance
    const [users, totalCount] = await Promise.all([
      User.find(filter)
        .sort(sort)
        .skip(skip)
        .limit(limitNum)
        .select("-refreshTokens -passwordResetToken"),
      User.countDocuments(filter),
    ]);

    // Calculate pagination info
    const totalPages = Math.ceil(totalCount / limitNum);
    const hasNextPage = pageNum < totalPages;
    const hasPrevPage = pageNum > 1;

    return {
      users,
      pagination: {
        currentPage: pageNum,
        totalPages,
        totalCount,
        limit: limitNum,
        hasNextPage,
        hasPrevPage,
      },
    };
  } catch {
    throw new AppError("Error fetching users", 500);
  }
};

// Get user by ID
export const getUserById = async (userId: Id) => {
  const user = await User.findById(userId).select(
    "-refreshTokens -passwordResetToken"
  );

  if (!user) {
    throw new AppError("User not found", 404);
  }

  return user;
};

// Get user profile (current user)
export const getUserProfile = async (userId: Id) => {
  const user = await User.findById(userId).select(
    "-refreshTokens -passwordResetToken"
  );

  if (!user) {
    throw new AppError("User not found", 404);
  }

  return user;
};

// Update user profile
export const updateUserProfile = async (
  userId: Id,
  updateData: { name?: string }
) => {
  const { name } = updateData;

  const user = await User.findById(userId);
  if (!user) {
    throw new AppError("User not found", 404);
  }

  // Update only allowed fields
  if (name !== undefined) user.name = name;

  await user.save();

  return user;
};

// Update user by admin
export const updateUserByAdmin = async (
  userId: Id,
  updateData: { name?: string; email?: string; role?: UserRole; isActive?: boolean },
  adminId: Id
) => {
  const { name, email, role, isActive } = updateData;

  const user = await User.findById(userId);
  if (!user) {
    throw new AppError("User not found", 404);
  }

  // Prevent admin from deactivating themselves
  if (String(userId) === String(adminId) && isActive === false) {
    throw new AppError("Cannot deactivate your own account", 400);
  }

  // Check if email already exists (if being updated)
  if (email && email !== user.email) {
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      throw new AppError("Email already exists", 400);
    }
    user.email = email;
  }

  // Update fields
  if (name !== undefined) user.name = name;
  if (role !== undefined) user.role = role;
  if (isActive !== undefined) user.isActive = isActive;

  await user.save();

  return user;
};

// Delete user (soft delete by deactivating)
export const deleteUser = async (userId: Id, adminId: Id) => {
  const user = await User.findById(userId);
  if (!user) {
    throw new AppError("User not found", 404);
  }

  // Prevent admin from deleting themselves
  if (String(userId) === String(adminId)) {
    throw new AppError("Cannot delete your own account", 400);
  }

  user.isActive = false;
  await user.save();

  // Clear all refresh tokens
  await user.clearRefreshTokens();

  return { message: "User deleted successfully" };
};

// Permanently delete user (only for super admin)
export const permanentlyDeleteUser = async (userId: Id, adminId: Id) => {
  if (String(userId) === String(adminId)) {
    throw new AppError("Cannot delete your own account", 400);
  }

  const user = await User.findByIdAndDelete(userId);
  if (!user) {
    throw new AppError("User not found", 404);
  }

  return { message: "User permanently deleted" };
};

// Reactivate user
export const reactivateUser = async (userId: Id) => {
  const user = await User.findById(userId);
  if (!user) {
    throw new AppError("User not found", 404);
  }

  user.isActive = true;
  await user.save();

  return user;
};

// Get user statistics
export const getUserStats = async () => {
  try {
    const stats = await User.aggregate([
      {
        $group: {
          _id: null,
          totalUsers: { $sum: 1 },
          activeUsers: {
            $sum: { $cond: [{ $eq: ["$isActive", true] }, 1, 0] },
          },
          inactiveUsers: {
            $sum: { $cond: [{ $eq: ["$isActive", false] }, 1, 0] },
          },
        },
      },
    ]);

    const roleStats = await User.aggregate([
      {
        $group: {
          _id: "$role",
          count: { $sum: 1 },
        },
      },
    ]);

    const monthlySignups = await User.aggregate([
      {
        $match: {
          createdAt: {
            $gte: new Date(
              new Date().getFullYear(),
              new Date().getMonth() - 11,
              1
            ),
          },
        },
      },
      {
        $group: {
          _id: {
            year: { $year: "$createdAt" },
            month: { $month: "$createdAt" },
          },
          count: { $sum: 1 },
        },
      },
      {
        $sort: { "_id.year": 1, "_id.month": 1 },
      },
    ]);

    return {
      overview: stats[0] || {
        totalUsers: 0,
        activeUsers: 0,
        inactiveUsers: 0,
      },
      roleDistribution: roleStats,
      monthlySignups,
    };
  } catch {
    throw new AppError("Error fetching user statistics", 500);
  }
};

// Search users by multiple criteria
export const searchUsers = async (searchTerm: string, filters: UserQuery = {}) => {
  const { role, isActive, limit = "20" } = filters;
  const safeSearch = escapeRegex(searchTerm);

  const filter: MongoFilter = {
    $or: [
      { name: { $regex: safeSearch, $options: "i" } },
      { email: { $regex: safeSearch, $options: "i" } },
    ],
  };

  if (role) filter.role = role;
  if (isActive !== undefined) {
    filter.isActive = isActive === "true";
  }

  const users = await User.find(filter)
    .limit(Math.min(100, Math.max(1, parseInt(limit, 10) || 20)))
    .select("name email role isActive createdAt")
    .sort({ name: 1 });

  return users;
};

// Bulk update users
export const bulkUpdateUsers = async (
  userIds: string[],
  updateData: { role?: unknown; isActive?: unknown }
) => {
  const { role, isActive } = updateData;

  const updateFields: MongoFilter = {};
  if (role !== undefined) {
    if (!["user", "agent", "admin"].includes(role as string)) {
      throw new AppError("Invalid role specified", 400);
    }
    updateFields.role = role;
  }
  if (isActive !== undefined) {
    if (typeof isActive !== "boolean") {
      throw new AppError("isActive must be a boolean value", 400);
    }
    updateFields.isActive = isActive;
  }

  if (Object.keys(updateFields).length === 0) {
    throw new AppError("No valid update fields provided", 400);
  }

  const result = await User.updateMany({ _id: { $in: userIds } }, updateFields);

  return {
    message: `${result.modifiedCount} users updated successfully`,
    modifiedCount: result.modifiedCount,
  };
};
