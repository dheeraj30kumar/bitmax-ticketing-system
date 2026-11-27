
import User from "../../modules/user/user.model.js";

const safeUserFields = [
  "name",
  "email",
  "phone",
  "role",
  "isVerified",
  "emailVerified",
  "phoneVerified",
  "isActive",
  "createdAt",
  "updatedAt",
].join(" ");

const createError = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

// Get logged-in user's profile
export const getMyProfile = async (userId) => {
  const user = await User.findById(userId).select(safeUserFields);

  if (!user) {
    throw createError("User not found", 404);
  }

  return user;
};

// Update logged-in user's profile
export const updateMyProfile = async (userId, data) => {
  const allowedUpdates = {};

  if (data.name !== undefined) {
    if (typeof data.name !== "string") {
      throw createError("Name must be a string", 400);
    }

    const name = data.name.trim();

    if (name.length < 2 || name.length > 100) {
      throw createError(
        "Name must be between 2 and 100 characters",
        400
      );
    }

    allowedUpdates.name = name;
  }

  if (Object.keys(allowedUpdates).length === 0) {
    throw createError("No valid profile fields provided", 400);
  }

  const user = await User.findByIdAndUpdate(
    userId,
    { $set: allowedUpdates },
    {
      new: true,
      runValidators: true,
    }
  ).select(safeUserFields);

  if (!user) {
    throw createError("User not found", 404);
  }

  return user;
};

// Get all users with pagination and filters
export const getAllUsers = async (query) => {
  const page = Math.max(1, parseInt(query.page, 10) || 1);
  const limit = Math.min(
    100,
    Math.max(1, parseInt(query.limit, 10) || 10)
  );

  const filter = {};

  if (query.role) {
    if (!["customer", "agent", "admin"].includes(query.role)) {
      throw createError("Invalid user role", 400);
    }

    filter.role = query.role;
  }

  if (query.isActive !== undefined) {
    if (!["true", "false"].includes(query.isActive)) {
      throw createError("isActive must be true or false", 400);
    }

    filter.isActive = query.isActive === "true";
  }

  if (query.search?.trim()) {
    const search = query.search
      .trim()
      .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

    filter.$or = [
      { name: { $regex: search, $options: "i" } },
      { email: { $regex: search, $options: "i" } },
      { phone: { $regex: search, $options: "i" } },
    ];
  }

  const skip = (page - 1) * limit;

  const [users, totalUsers] = await Promise.all([
    User.find(filter)
      .select(safeUserFields)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),

    User.countDocuments(filter),
  ]);

  return {
    users,
    pagination: {
      totalUsers,
      currentPage: page,
      totalPages: Math.ceil(totalUsers / limit),
      pageSize: limit,
    },
  };
};

// Get a particular user by ID
export const getUserById = async (userId) => {
  const user = await User.findById(userId).select(safeUserFields);

  if (!user) {
    throw createError("User not found", 404);
  }

  return user;
};

// Change a user's role
export const updateUserRole = async (userId, role) => {
  if (!["customer", "agent", "admin"].includes(role)) {
    throw createError("Invalid user role", 400);
  }

  // Prevent demoting the last active admin
  if (role !== "admin") {
    const targetUser = await User.findById(userId);

    if (!targetUser) {
      throw createError("User not found", 404);
    }

    if (targetUser.role === "admin" && targetUser.isActive) {
      const activeAdminCount = await User.countDocuments({
        role: "admin",
        isActive: true,
      });

      if (activeAdminCount <= 1) {
        throw createError(
          "Cannot change the role of the last active admin",
          403
        );
      }
    }
  }

  const user = await User.findByIdAndUpdate(
    userId,
    { $set: { role } },
    { new: true, runValidators: true }
  ).select(safeUserFields);

  if (!user) {
    throw createError("User not found", 404);
  }

  return user;
};

// Activate or deactivate a user
export const updateUserStatus = async (userId, isActive) => {
  if (typeof isActive !== "boolean") {
    throw createError("isActive must be a boolean", 400);
  }

  // Prevent deactivating the last active admin
  if (isActive === false) {
    const targetUser = await User.findById(userId);

    if (!targetUser) {
      throw createError("User not found", 404);
    }

    if (targetUser.role === "admin" && targetUser.isActive) {
      const activeAdminCount = await User.countDocuments({
        role: "admin",
        isActive: true,
      });

      if (activeAdminCount <= 1) {
        throw createError(
          "Cannot deactivate the last active admin account",
          403
        );
      }
    }
  }

  const user = await User.findByIdAndUpdate(
    userId,
    { $set: { isActive } },
    { new: true, runValidators: true }
  ).select(safeUserFields);

  if (!user) {
    throw createError("User not found", 404);
  }

  return user;
};
