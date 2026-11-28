
import mongoose from "mongoose";
import Ticket from "../../modules/ticket/ticket.model.js";
import User from "../../modules/user/user.model.js";
import Category from "../../modules/category/category.model.js";
import TicketActivity from "../../modules/ticketActivity/ticketActivity.model.js";
import EmailEvent from "../../modules/email/emailEvent.model.js";
import ticketCreatedTemplate from "../../templates/email/ticketCreated.template.js";
import ticketAssignedTemplate from "../../templates/email/ticketAssigned.template.js";
import ticketStatusTemplate from "../../templates/email/ticketStatus.template.js";
import { createNotification } from "../notification/notification.js";

// ALLOWED VALUES
const ALLOWED_PRIORITIES = ["low", "medium", "high", "urgent"];

const ALLOWED_STATUSES = [
    "open",
    "pending",
    "in-progress",
    "resolved",
    "closed",
    "reopened"
];

// RUN NON-ESSENTIAL TASKS IN BACKGROUND
const runInBackground = (task, label) => {
    setImmediate(() => {
        Promise.resolve()
            .then(task)
            .catch((error) => {
                console.error(`${label} failed:`, error.message);
            });
    });
};


// COMMON VALIDATION HELPERS
const validateObjectId = (id, fieldName = "ID") => {
    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
        const error = new Error(`Invalid ${fieldName}`);
        error.statusCode = 400;
        throw error;
    }
};

const validateText = (value, fieldName, maxLength) => {
    if (
        typeof value !== "string" ||
        !value.trim() ||
        value.trim().length > maxLength
    ) {
        const error = new Error(
            `${fieldName} is required and must not exceed ${maxLength} characters`
        );
        error.statusCode = 400;
        throw error;
    }

    return value.trim();
};

const validatePriority = (priority) => {
    if (!ALLOWED_PRIORITIES.includes(priority)) {
        const error = new Error(
            `Priority must be one of: ${ALLOWED_PRIORITIES.join(", ")}`
        );
        error.statusCode = 400;
        throw error;
    }
};

const validateCategory = async (categoryId) => {
    validateObjectId(categoryId, "category ID");

    const category = await Category.findOne({
        _id: categoryId,
        isActive: true
    });

    if (!category) {
        const error = new Error("Active category not found");
        error.statusCode = 404;
        throw error;
    }

    return category;
};


// CREATE TICKET

// CREATE TICKET
export const createTicket = async (data, user) => {
    const startTime = Date.now();

    if (!data || typeof data !== "object" || Array.isArray(data)) {
        const error = new Error("Invalid request payload");
        error.statusCode = 400;
        throw error;
    }

    const {
        subject,
        description,
        priority = "medium",
        category
    } = data;

    const cleanSubject = validateText(subject, "Subject", 200);
    const cleanDescription = validateText(description, "Description", 5000);

    validatePriority(priority);

    await validateCategory(category);

    const ticketNumber = `TKT-${Date.now()}-${Math.floor(
        1000 + Math.random() * 9000
    )}`;

    // 1. CREATE TICKET
    const ticket = await Ticket.create({
        ticketNumber,
        subject: cleanSubject,
        description: cleanDescription,
        requesterId: user._id,
        requesterEmail: user.email,
        category,
        priority,
        status: "open"
    });

    // 2. CREATE TICKET ACTIVITY
    await TicketActivity.create({
        ticketId: ticket._id,
        actorId: user._id,
        action: "ticket_created",
        oldValue: null,
        newValue: {
            status: ticket.status
        },
        metadata: {
            ticketNumber: ticket.ticketNumber,
            subject: ticket.subject,
            priority: ticket.priority,
            category: ticket.category
        }
    });

    // 3. SEND CONFIRMATION EMAIL IN BACKGROUND
    runInBackground(async () => {
        let emailEvent;

        try {
            const { default: sendEmail } = await import("../email/email.js");

            emailEvent = await EmailEvent.create({
                ticketId: ticket._id,
                direction: "outbound",
                status: "pending"
            });

            const emailContent = ticketCreatedTemplate(ticket);

            const result = await sendEmail({
                to: ticket.requesterEmail,
                subject: emailContent.subject,
                text: emailContent.text,
                html: emailContent.html
            });

            await EmailEvent.findByIdAndUpdate(emailEvent._id, {
                providerMessageId: result.messageId,
                status: "sent",
                processedAt: new Date()
            });

            console.log(
                "Ticket confirmation email sent:",
                ticket.ticketNumber
            );

        } catch (emailError) {
            if (emailEvent) {
                await EmailEvent.findByIdAndUpdate(emailEvent._id, {
                    status: "failed",
                    error: emailError.message,
                    processedAt: new Date()
                }).catch((updateError) => {
                    console.error(
                        "Email event update failed:",
                        updateError.message
                    );
                });
            }

            console.error(
                "Ticket confirmation email failed:",
                emailError.message
            );
        }
    }, "Ticket confirmation email");

    console.log(
        `[TICKET TIMING] Ticket created in ${Date.now() - startTime}ms`
    );

    // 4. RETURN RESPONSE WITHOUT WAITING FOR EMAIL
    return {
        message: "Ticket created successfully",
        ticket
    };
};


// GET ALL TICKETS
export const getAllTickets = async (user) => {
    let filter = {};

    if (user.role === "customer") {
        filter.requesterId = user._id;
    } else if (user.role === "agent") {
        filter.assignedTo = user._id;
    } else if (user.role !== "admin") {
        const error = new Error("Access denied");
        error.statusCode = 403;
        throw error;
    }

    return Ticket.find(filter)
        .populate("requesterId", "name email")
        .populate("assignedTo", "name email")
        .populate("category", "name")
        .sort({ createdAt: -1 });
};


// GET TICKET BY ID
export const getTicketById = async (ticketId, user) => {
    validateObjectId(ticketId, "ticket ID");

    const ticket = await Ticket.findById(ticketId)
        .populate("requesterId", "name email")
        .populate("assignedTo", "name email")
        .populate("category", "name");

    if (!ticket) {
        const error = new Error("Ticket not found");
        error.statusCode = 404;
        throw error;
    }

    const isOwner =
        ticket.requesterId._id.toString() === user._id.toString();

    const isAssignedAgent =
        ticket.assignedTo?._id.toString() === user._id.toString();

    if (!isOwner && !isAssignedAgent && user.role !== "admin") {
        const error = new Error("Access denied");
        error.statusCode = 403;
        throw error;
    }

    return ticket;
};


// UPDATE TICKET
export const updateTicket = async (ticketId, data, user) => {
    validateObjectId(ticketId, "ticket ID");

    if (!data || typeof data !== "object" || Array.isArray(data)) {
        const error = new Error("Invalid request payload");
        error.statusCode = 400;
        throw error;
    }

    const allowedFields = [
        "subject",
        "description",
        "priority",
        "category"
    ];

    const receivedFields = Object.keys(data);

    if (receivedFields.length === 0) {
        const error = new Error("At least one field is required for update");
        error.statusCode = 400;
        throw error;
    }

    const invalidFields = receivedFields.filter(
        (field) => !allowedFields.includes(field)
    );

    if (invalidFields.length > 0) {
        const error = new Error(
            `Unsupported fields: ${invalidFields.join(", ")}`
        );
        error.statusCode = 400;
        throw error;
    }

    const ticket = await Ticket.findById(ticketId);

    if (!ticket) {
        const error = new Error("Ticket not found");
        error.statusCode = 404;
        throw error;
    }

    const isOwner =
        ticket.requesterId.toString() === user._id.toString();

    if (!isOwner && user.role !== "admin") {
        const error = new Error("Access denied");
        error.statusCode = 403;
        throw error;
    }

    const oldValue = {};
    const newValue = {};
    const changedFields = [];

    for (const field of receivedFields) {
        let newFieldValue = data[field];

        if (field === "subject") {
            newFieldValue = validateText(newFieldValue, "Subject", 200);
        }

        if (field === "description") {
            newFieldValue = validateText(newFieldValue, "Description", 5000);
        }

        if (field === "priority") {
            validatePriority(newFieldValue);
        }

        if (field === "category") {
            await validateCategory(newFieldValue);
        }

        const currentValue = ticket[field];

        const oldFieldValue = currentValue?.toString() ?? null;
        const updatedFieldValue = newFieldValue?.toString() ?? null;

        if (oldFieldValue !== updatedFieldValue) {
            oldValue[field] = currentValue;
            newValue[field] = newFieldValue;
            changedFields.push(field);

            ticket[field] = newFieldValue;
        }
    }

    if (changedFields.length > 0) {
        await ticket.save();

        await TicketActivity.create({
            ticketId: ticket._id,
            actorId: user._id,
            action: "ticket_updated",
            oldValue,
            newValue,
            metadata: {
                changedFields
            }
        });
    }

    return ticket;
};


// ASSIGN TICKET

// ASSIGN TICKET
export const assignTicket = async (ticketId, agentId, user) => {
    const startTime = Date.now();

    if (user.role !== "admin") {
        const error = new Error("Only admin can assign tickets");
        error.statusCode = 403;
        throw error;
    }

    validateObjectId(ticketId, "ticket ID");
    validateObjectId(agentId, "agent ID");

    const [agent, ticket] = await Promise.all([
        User.findOne({
            _id: agentId,
            role: "agent",
            isActive: true
        }).select("name email"),

        Ticket.findById(ticketId)
    ]);

    if (!agent) {
        const error = new Error("Active agent not found");
        error.statusCode = 404;
        throw error;
    }

    if (!ticket) {
        const error = new Error("Ticket not found");
        error.statusCode = 404;
        throw error;
    }

    const oldAssignedTo = ticket.assignedTo
        ? ticket.assignedTo.toString()
        : null;

    const newAssignedTo = agentId.toString();

    if (oldAssignedTo === newAssignedTo) {
        return ticket;
    }

    ticket.assignedTo = agentId;
    ticket.assignedAt = new Date();

    await ticket.save();

    await TicketActivity.create({
        ticketId: ticket._id,
        actorId: user._id,
        action: "ticket_assigned",
        oldValue: {
            assignedTo: oldAssignedTo
        },
        newValue: {
            assignedTo: newAssignedTo
        },
        metadata: {
            assignedAgentName: agent.name,
            assignedAgentEmail: agent.email
        }
    });

    // IN-APP NOTIFICATION IN BACKGROUND
    runInBackground(async () => {
        await createNotification({
            recipientId: agent._id,
            ticketId: ticket._id,
            type: "ticket_assigned",
            title: "New Ticket Assigned",
            message: `Ticket ${ticket.ticketNumber} - ${ticket.subject} has been assigned to you.`
        });
    }, "Ticket assignment notification");

    // EMAIL IN BACKGROUND
    runInBackground(async () => {
        let emailEvent;

        try {
            const { default: sendEmail } = await import("../email/email.js");

            emailEvent = await EmailEvent.create({
                ticketId: ticket._id,
                direction: "outbound",
                status: "pending"
            });

            const emailContent = ticketAssignedTemplate(ticket, agent);

            const result = await sendEmail({
                to: agent.email,
                subject: emailContent.subject,
                text: emailContent.text,
                html: emailContent.html
            });

            await EmailEvent.findByIdAndUpdate(emailEvent._id, {
                providerMessageId: result.messageId,
                status: "sent",
                processedAt: new Date()
            });

            console.log("Ticket assignment email sent:", agent.email);

        } catch (error) {
            if (emailEvent) {
                await EmailEvent.findByIdAndUpdate(emailEvent._id, {
                    status: "failed",
                    error: error.message,
                    processedAt: new Date()
                }).catch(() => {});
            }

            console.error("Assignment email failed:", error.message);
        }
    }, "Ticket assignment email");

    console.log(
        `[ASSIGN TIMING] Ticket assigned in ${Date.now() - startTime}ms`
    );

    return ticket;
};



// UPDATE TICKET STATUS

// UPDATE TICKET STATUS
export const updateTicketStatus = async (ticketId, status, user) => {
    const startTime = Date.now();

    validateObjectId(ticketId, "ticket ID");

    if (
        typeof status !== "string" ||
        !ALLOWED_STATUSES.includes(status)
    ) {
        const error = new Error(
            `Status must be one of: ${ALLOWED_STATUSES.join(", ")}`
        );
        error.statusCode = 400;
        throw error;
    }

    const ticket = await Ticket.findById(ticketId);

    if (!ticket) {
        const error = new Error("Ticket not found");
        error.statusCode = 404;
        throw error;
    }

    const isAssignedAgent =
        ticket.assignedTo?.toString() === user._id.toString();

    if (user.role !== "admin" && !isAssignedAgent) {
        const error = new Error("Access denied");
        error.statusCode = 403;
        throw error;
    }

    const oldStatus = ticket.status;

    if (oldStatus === status) {
        return ticket;
    }

    ticket.status = status;

    if (status === "resolved") {
        ticket.resolvedAt = new Date();
        ticket.closedAt = null;
    }

    if (status === "closed") {
        ticket.closedAt = new Date();
    }

    if (status === "reopened") {
        ticket.resolvedAt = null;
        ticket.closedAt = null;
    }

    await ticket.save();

    await TicketActivity.create({
        ticketId: ticket._id,
        actorId: user._id,
        action: "status_changed",
        oldValue: {
            status: oldStatus
        },
        newValue: {
            status
        },
        metadata: {
            ticketNumber: ticket.ticketNumber
        }
    });

    // IN-APP NOTIFICATION IN BACKGROUND
    runInBackground(async () => {
        const notificationType =
            ["resolved", "closed", "reopened"].includes(status)
                ? `ticket_${status}`
                : "status_changed";

        await createNotification({
            recipientId: ticket.requesterId,
            ticketId: ticket._id,
            type: notificationType,
            title: "Ticket Status Updated",
            message: `Your ticket ${ticket.ticketNumber} status changed from ${oldStatus} to ${status}.`
        });
    }, "Ticket status notification");

    // EMAIL IN BACKGROUND
    const emailStatuses = ["resolved", "closed", "reopened"];

    if (emailStatuses.includes(status)) {
        runInBackground(async () => {
            let emailEvent;

            try {
                const { default: sendEmail } = await import("../email/email.js");

                emailEvent = await EmailEvent.create({
                    ticketId: ticket._id,
                    direction: "outbound",
                    status: "pending"
                });

                const emailContent = ticketStatusTemplate(
                    ticket,
                    oldStatus,
                    status
                );

                const result = await sendEmail({
                    to: ticket.requesterEmail,
                    subject: emailContent.subject,
                    text: emailContent.text,
                    html: emailContent.html
                });

                await EmailEvent.findByIdAndUpdate(emailEvent._id, {
                    providerMessageId: result.messageId,
                    status: "sent",
                    processedAt: new Date()
                });

                console.log(
                    `Ticket ${status} email sent:`,
                    ticket.requesterEmail
                );

            } catch (error) {
                if (emailEvent) {
                    await EmailEvent.findByIdAndUpdate(emailEvent._id, {
                        status: "failed",
                        error: error.message,
                        processedAt: new Date()
                    }).catch(() => {});
                }

                console.error("Ticket status email failed:", error.message);
            }
        }, "Ticket status email");
    }

    console.log(
        `[STATUS TIMING] Ticket status updated in ${Date.now() - startTime}ms`
    );

    return ticket;
};
