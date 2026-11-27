
import Ticket from "../../modules/ticket/ticket.model.js";
import TicketActivity from "../../modules/ticketActivity/ticketActivity.model.js";
import Category from "../../modules/category/category.model.js";

// GET DASHBOARD SUMMARY
export const getDashboardSummary = async (user) => {
    if (!user || !user._id || !user.role) {
        const error = new Error("Authentication required");
        error.statusCode = 401;
        throw error;
    }

    // Apply role-based ticket visibility
    let match = {};

    if (user.role === "customer") {
        match.requesterId = user._id;
    } else if (user.role === "agent") {
        match.assignedTo = user._id;
    } else if (user.role !== "admin") {
        const error = new Error("You are not authorized to view this dashboard");
        error.statusCode = 403;
        throw error;
    }

    // Get ticket statistics
    const [statistics] = await Ticket.aggregate([
        { $match: match },
        {
            $facet: {
                total: [
                    { $count: "count" }
                ],

                statusCounts: [
                    {
                        $group: {
                            _id: "$status",
                            count: { $sum: 1 }
                        }
                    }
                ],

                priorityCounts: [
                    {
                        $group: {
                            _id: "$priority",
                            count: { $sum: 1 }
                        }
                    }
                ],

                categoryCounts: [
                    {
                        $group: {
                            _id: "$category",
                            count: { $sum: 1 }
                        }
                    },
                    {
                        $lookup: {
                            from: Category.collection.name,
                            localField: "_id",
                            foreignField: "_id",
                            as: "categoryInfo"
                        }
                    },
                    {
                        $unwind: {
                            path: "$categoryInfo",
                            preserveNullAndEmptyArrays: true
                        }
                    },
                    {
                        $project: {
                            _id: 0,
                            categoryId: "$_id",
                            category: {
                                $ifNull: ["$categoryInfo.name", "Unknown"]
                            },
                            count: 1
                        }
                    },
                    { $sort: { count: -1 } }
                ]
            }
        }
    ]);

    // Format status counts, including statuses with zero tickets
    const statuses = [
        "open",
        "pending",
        "in-progress",
        "resolved",
        "closed",
        "reopened"
    ];

    const statusSummary = Object.fromEntries(
        statuses.map(status => [status, 0])
    );

    for (const item of statistics?.statusCounts || []) {
        statusSummary[item._id] = item.count;
    }

    // Format priority counts
    const priorities = ["low", "medium", "high", "urgent"];

    const prioritySummary = Object.fromEntries(
        priorities.map(priority => [priority, 0])
    );

    for (const item of statistics?.priorityCounts || []) {
        prioritySummary[item._id] = item.count;
    }

    const totalTickets = statistics?.total?.[0]?.count || 0;

    // Get ticket IDs visible to the current user
    const ticketIds = await Ticket.distinct("_id", match);

    // Get the five latest activities for visible tickets
    const recentActivities = ticketIds.length
        ? await TicketActivity.find({
            ticketId: { $in: ticketIds }
        })
            .sort({ createdAt: -1 })
            .limit(5)
            .populate("actorId", "name email role")
            .populate("ticketId", "ticketNumber subject")
            .lean()
        : [];

    return {
        totalTickets,

        statusCounts: statusSummary,

        priorityCounts: prioritySummary,

        categoryCounts: statistics?.categoryCounts || [],

        recentActivities
    };
};
