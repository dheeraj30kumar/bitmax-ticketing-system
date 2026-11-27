import API from "../../services/api";

// GET ALL USERS
export const getUsers = async (params = {}) => {
  const response = await API.get("/users", { params });
  return response.data;
};

// GET USER BY ID
export const getUserById = async (userId) => {
  const response = await API.get(`/users/${userId}`);
  return response.data;
};

// UPDATE USER ROLE
export const updateUserRole = async (userId, role) => {
  const response = await API.patch(`/users/${userId}/role`, {
    role,
  });
  return response.data;
};

// UPDATE USER STATUS
export const updateUserStatus = async (userId, isActive) => {
  const response = await API.patch(`/users/${userId}/status`, {
    isActive,
  });
  return response.data;
};