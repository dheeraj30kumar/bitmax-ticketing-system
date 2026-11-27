import API from "../../services/api";

// GET ALL CATEGORIES
export const getCategories = async () => {
  const response = await API.get("/categories");
  return response.data;
};