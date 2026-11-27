import API from "../../services/api";

// Get all categories
export const getCategories = async () => {
  const response = await API.get("/categories");
  return response.data;
};

// Get category by ID
export const getCategoryById = async (categoryId) => {
  const response = await API.get(`/categories/${categoryId}`);
  return response.data;
};

// Create category
export const createCategory = async (categoryData) => {
  const response = await API.post("/categories", categoryData);
  return response.data;
};

// Update category
export const updateCategory = async (categoryId, categoryData) => {
  const response = await API.put(
    `/categories/${categoryId}`,
    categoryData
  );
  return response.data;
};

// Deactivate category
export const deleteCategory = async (categoryId) => {
  const response = await API.delete(`/categories/${categoryId}`);
  return response.data;
};