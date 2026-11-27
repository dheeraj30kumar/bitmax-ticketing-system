
import * as ticketService from "../../service/ticket/ticket.js";

// 1. CREATE TICKET
export const createTicket = async (req, res, next) => {
    try {
        const result = await ticketService.createTicket(
            req.body || {},
            req.user
        );

        return res.status(201).json({
            success: true,
            ...result
        });
    } catch (error) {
        next(error);
    }
};

// 2. GET ALL TICKETS
export const getAllTickets = async (req, res, next) => {
    try {
        const tickets = await ticketService.getAllTickets(req.user);

        return res.status(200).json({
            success: true,
            count: tickets.length,
            tickets
        });
    } catch (error) {
        next(error);
    }
};

// 3. GET TICKET BY ID
export const getTicketById = async (req, res, next) => {
    try {
        const ticket = await ticketService.getTicketById(
            req.params.id,
            req.user
        );

        return res.status(200).json({
            success: true,
            ticket: ticket.toObject()
        });
    } catch (error) {
        next(error);
    }
};

// 4. UPDATE TICKET
export const updateTicket = async (req, res, next) => {
    try {
        const ticket = await ticketService.updateTicket(
            req.params.id,
            req.body || {},
            req.user
        );

        return res.status(200).json({
            success: true,
            message: "Ticket updated successfully",
            ticket: ticket.toObject()
        });
    } catch (error) {
        next(error);
    }
};

// 5. ASSIGN TICKET
export const assignTicket = async (req, res, next) => {
    try {
        const ticket = await ticketService.assignTicket(
            req.params.id,
            req.body?.agentId,
            req.user
        );

        return res.status(200).json({
            success: true,
            message: "Ticket assigned successfully",
            ticket: ticket.toObject()
        });
    } catch (error) {
        next(error);
    }
};

// 6. UPDATE TICKET STATUS
export const updateTicketStatus = async (req, res, next) => {
    try {
        const ticket = await ticketService.updateTicketStatus(
            req.params.id,
            req.body?.status,
            req.user
        );

        return res.status(200).json({
            success: true,
            message: "Ticket status updated successfully",
            ticket: ticket.toObject()
        });
    } catch (error) {
        next(error);
    }
};

// REUSABLE LIFECYCLE HANDLER
const handleTicketLifecycle = (status, message) => {
    return async (req, res, next) => {
        try {
            const ticket = await ticketService.updateTicketStatus(
                req.params.id,
                status,
                req.user
            );

            return res.status(200).json({
                success: true,
                message,
                ticket: ticket.toObject()
            });
        } catch (error) {
            next(error);
        }
    };
};

// 7. RESOLVE TICKET
export const resolveTicket = handleTicketLifecycle(
    "resolved",
    "Ticket resolved successfully"
);

// 8. REOPEN TICKET
export const reopenTicket = handleTicketLifecycle(
    "reopened",
    "Ticket reopened successfully"
);

// 9. CLOSE TICKET
export const closeTicket = handleTicketLifecycle(
    "closed",
    "Ticket closed successfully"
);
