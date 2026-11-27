import API from "../../services/api";

// GET DASHBOARD SUMMARY
export const getDashboardSummary = async () => {
  const response = await API.get("/dashboard/summary");
  return response.data;
};