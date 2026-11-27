
import * as ticketActivityService from "../../service/ticketActivity/ticketActivity.js";

// CREATE ACTIVITY
export const createActivity = async (req, res, next) => {
    try {
        const activity = await ticketActivityService.createActivity(
            req.body || {},
            req.user
        );

        return res.status(201).json({
            success: true,
            message: "Ticket activity created successfully",
            data: activity.toObject(),
        });
    } catch (error) {
        next(error);
    }
};

// GET TICKET ACTIVITIES
export const getTicketActivities = async (req, res, next) => {
    try {
        const activities =
            await ticketActivityService.getTicketActivities(
                req.params.ticketId,
                req.user
            );

        return res.status(200).json({
            success: true,
            count: activities.length,
            activities: activities.map((activity) =>
                activity.toObject()
            ),
        });
    } catch (error) {
        next(error);
    }
};
