
import * as userService from "../../service/user/user.js";

// GET /api/v1/users/me
export const getMyProfile = async (req, res, next) => {
  try {
    const user = await userService.getMyProfile(req.user.id);

    res.status(200).json({
      success: true,
      message: "Profile fetched successfully",
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

// PUT /api/v1/users/me
export const updateMyProfile = async (req, res, next) => {
  try {
    const user = await userService.updateMyProfile(
      req.user.id,
      req.body
    );

    res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/v1/users
export const getAllUsers = async (req, res, next) => {
  try {
    const result = await userService.getAllUsers(req.query);

    res.status(200).json({
      success: true,
      message: "Users fetched successfully",
      ...result,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/v1/users/:id
export const getUserById = async (req, res, next) => {
  try {
    const user = await userService.getUserById(req.params.id);

    res.status(200).json({
      success: true,
      message: "User fetched successfully",
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/v1/users/:id/role
// PATCH /api/v1/users/:id/role
export const updateUserRole = async (req, res, next) => {
  try {
    // Prevent admin from changing their own role
    if (String(req.params.id) === String(req.user.id)) {
      return res.status(403).json({
        success: false,
        message: "You cannot change your own role",
      });
    }

    const user = await userService.updateUserRole(
      req.params.id,
      req.body.role
    );

    res.status(200).json({
      success: true,
      message: "User role updated successfully",
      data: user,
    });
  } catch (error) {
    next(error);
  }
};
// PATCH /api/v1/users/:id/status
// PATCH /api/v1/users/:id/status
export const updateUserStatus = async (req, res, next) => {
  try {
    // Prevent admin from deactivating their own account
    if (
      String(req.params.id) === String(req.user.id) &&
      req.body.isActive === false
    ) {
      return res.status(403).json({
        success: false,
        message: "You cannot deactivate your own account",
      });
    }

    const user = await userService.updateUserStatus(
      req.params.id,
      req.body.isActive
    );

    res.status(200).json({
      success: true,
      message: "User status updated successfully",
      data: user,
    });
  } catch (error) {
    next(error);
  }
};