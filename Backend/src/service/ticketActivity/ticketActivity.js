
import mongoose from "mongoose";
import TicketActivity from "../../modules/ticketActivity/ticketActivity.model.js";
import Ticket from "../../modules/ticket/ticket.model.js";

// CREATE TICKET ACTIVITY
export const createActivity = async (data, user) => {
    const { ticketId, action, description, metadata } = data;

    if (!ticketId || !mongoose.Types.ObjectId.isValid(ticketId)) {
        const error = new Error("Valid ticket ID is required");
        error.statusCode = 400;
        throw error;
    }

    if (!action || !description) {
        const error = new Error("Action and description are required");
        error.statusCode = 400;
        throw error;
    }

    const ticket = await Ticket.findById(ticketId);

    if (!ticket) {
        const error = new Error("Ticket not found");
        error.statusCode = 404;
        throw error;
    }

    const isOwner = ticket.requesterId.toString() === user._id.toString();
    const isAssignedAgent =
        ticket.assignedTo?.toString() === user._id.toString();
    const isAdmin = user.role === "admin";

    if (!isOwner && !isAssignedAgent && !isAdmin) {
        const error = new Error("Access denied");
        error.statusCode = 403;
        throw error;
    }

    const activity = await TicketActivity.create({
        ticketId,
        actorId: user._id,
        actorEmail: user.email,
        actorRole: user.role,
        action: action.trim(),
        description: description.trim(),
        metadata: metadata || {},
        source: "web",
    });

    return activity;
};

// GET TICKET ACTIVITIES
export const getTicketActivities = async (ticketId, user) => {
    if (!mongoose.Types.ObjectId.isValid(ticketId)) {
        const error = new Error("Invalid ticket ID");
        error.statusCode = 400;
        throw error;
    }

    const ticket = await Ticket.findById(ticketId);

    if (!ticket) {
        const error = new Error("Ticket not found");
        error.statusCode = 404;
        throw error;
    }

    const isOwner = ticket.requesterId.toString() === user._id.toString();
    const isAssignedAgent =
        ticket.assignedTo?.toString() === user._id.toString();
    const isAdmin = user.role === "admin";

    if (!isOwner && !isAssignedAgent && !isAdmin) {
        const error = new Error("Access denied");
        error.statusCode = 403;
        throw error;
    }

    const activities = await TicketActivity.find({ ticketId })
        .populate("actorId", "name email role")
        .sort({ createdAt: -1 });

    return activities;
};
