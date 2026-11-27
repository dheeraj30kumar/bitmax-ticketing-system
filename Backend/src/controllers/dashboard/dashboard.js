
import * as dashboardService from "../../service/dashboard/dashboard.js";

// GET DASHBOARD SUMMARY
export const getDashboardSummary = async (req, res, next) => {
    try {
        const summary = await dashboardService.getDashboardSummary(
            req.user
        );

        return res.status(200).json({
            success: true,
            message: "Dashboard summary fetched successfully",
            summary
        });
    } catch (error) {
        next(error);
    }
};
