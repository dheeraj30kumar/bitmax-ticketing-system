
import mongoose from "mongoose";

import TicketMessage from "../../modules/ticketMessage/ticketMessage.model.js";
import Ticket from "../../modules/ticket/ticket.model.js";
import TicketActivity from "../../modules/ticketActivity/ticketActivity.model.js";
import EmailEvent from "../../modules/email/emailEvent.model.js";
import User from "../../modules/user/user.model.js";

import customerReplyTemplate from "../../templates/email/customerReply.template.js";
import agentReplyTemplate from "../../templates/email/agentReply.template.js";

import uploadFile, {
    deleteUploadedFile
} from "../email/fileUpload.js";

import { createNotification } from "../notification/notification.js";
import queueEmail from "../email/queueEmail.js";

// BACKGROUND TASK HANDLER
const runInBackground = (task, label) => {
    setImmediate(() => {
        Promise.resolve()
            .then(task)
            .catch((error) => {
                console.error(`${label} failed:`, error.message);
            });
    });
};

// QUEUE REPLY EMAIL IN BACKGROUND
const queueReplyEmailInBackground = async (ticket, newMessage, user) => {
    let recipientEmail;
    let emailTemplate;

    if (user.role === "customer") {
        const agent = await User.findById(ticket.assignedTo);

        if (!agent || !agent.isActive || !agent.email) {
            return;
        }

        recipientEmail = agent.email;
        emailTemplate = agentReplyTemplate;
    } else {
        recipientEmail = ticket.requesterEmail;
        emailTemplate = customerReplyTemplate;
    }

    if (!recipientEmail) return;

    let emailEvent;

    try {
        emailEvent = await EmailEvent.create({
            ticketId: ticket._id,
            messageId: newMessage._id,
            direction: "outbound",
            status: "pending"
        });

        const emailContent = emailTemplate(
            ticket,
            newMessage,
            user
        );

        await queueEmail({
            to: recipientEmail,
            subject: emailContent.subject,
            text: emailContent.text,
            html: emailContent.html,
            emailEventId: emailEvent._id.toString()
        });

        console.log("Reply email queued:", recipientEmail);

    } catch (error) {
        if (emailEvent) {
            await EmailEvent.findByIdAndUpdate(emailEvent._id, {
                status: "failed",
                error: error.message,
                processedAt: new Date()
            }).catch((updateError) => {
                console.error(
                    "Reply email event update failed:",
                    updateError.message
                );
            });
        }

        console.error("Reply email queue failed:", error.message);
    }
};

// CREATE IN-APP NOTIFICATION IN BACKGROUND
const createReplyNotification = async (ticket, user) => {
    let recipientId = null;
    let notificationTitle = "";
    let notificationMessage = "";

    if (user.role === "customer" && ticket.assignedTo) {
        recipientId = ticket.assignedTo;
        notificationTitle = "New Customer Reply";

        notificationMessage =
            `Customer replied to ticket ${ticket.ticketNumber}: ${ticket.subject}`;

    } else if (
        user.role === "agent" ||
        user.role === "admin"
    ) {
        recipientId = ticket.requesterId;
        notificationTitle = "New Ticket Reply";

        notificationMessage =
            `A support team member replied to your ticket ${ticket.ticketNumber}: ${ticket.subject}`;
    }

    if (
        recipientId &&
        recipientId.toString() !== user._id.toString()
    ) {
        await createNotification({
            recipientId,
            ticketId: ticket._id,
            type: "ticket_reply",
            title: notificationTitle,
            message: notificationMessage
        });
    }
};

// HELPER: DELETE UPLOADED CLOUDINARY FILES
const cleanupUploadedFiles = async (files) => {
    for (const file of files) {
        try {
            await deleteUploadedFile(
                file.publicId,
                file.resourceType
            );
        } catch (error) {
            console.error(
                "Cloudinary cleanup failed:",
                error.message
            );
        }
    }
};

// CREATE TICKET MESSAGE
export const createMessage = async (data, user, files = []) => {
    const requestStarted = Date.now();

    const logTime = (label, started) => {
        console.log(
            `[MESSAGE TIMING] ${label}: ${Date.now() - started} ms`
        );
    };

    const { ticketId, message, isInternal } = data;

    // 1. VALIDATE TICKET ID
    if (!ticketId || !mongoose.Types.ObjectId.isValid(ticketId)) {
        const error = new Error("Valid ticket ID is required");
        error.statusCode = 400;
        throw error;
    }

    // 2. VALIDATE MESSAGE
    if (!message || typeof message !== "string" || !message.trim()) {
        const error = new Error("Message is required");
        error.statusCode = 400;
        throw error;
    }

    // 3. VALIDATE ATTACHMENTS
    if (!Array.isArray(files) || files.length > 5) {
        const error = new Error("Maximum 5 attachments are allowed");
        error.statusCode = 400;
        throw error;
    }

    // 4. FIND TICKET
    let started = Date.now();

    const ticket = await Ticket.findById(ticketId);

    logTime("Ticket lookup", started);

    if (!ticket) {
        const error = new Error("Ticket not found");
        error.statusCode = 404;
        throw error;
    }

    // 5. CHECK USER PERMISSIONS
    const isOwner =
        ticket.requesterId.toString() === user._id.toString();

    const isAssignedAgent =
        ticket.assignedTo?.toString() === user._id.toString();

    const isAdmin = user.role === "admin";

    if (!isOwner && !isAssignedAgent && !isAdmin) {
        const error = new Error("Access denied");
        error.statusCode = 403;
        throw error;
    }

    // 6. CHECK INTERNAL NOTE PERMISSION
    const internalNote =
        isInternal === true || isInternal === "true";

    if (internalNote && !isAdmin && user.role !== "agent") {
        const error = new Error(
            "Only agents and admins can create internal notes"
        );

        error.statusCode = 403;
        throw error;
    }

    // 7. UPLOAD ATTACHMENTS
    const uploadedAttachments = [];

    started = Date.now();

    try {
        for (const file of files) {
            const uploadedFile = await uploadFile(
                file.buffer,
                file.originalname,
                file.mimetype
            );

            uploadedAttachments.push(uploadedFile);
        }
    } catch (error) {
        await cleanupUploadedFiles(uploadedAttachments);
        throw error;
    }

    logTime("Attachment uploads", started);

    // 8. CREATE MESSAGE
    let newMessage;

    started = Date.now();

    try {
        newMessage = await TicketMessage.create({
            ticketId,
            senderId: user._id,
            senderEmail: user.email,
            senderRole: user.role,
            type: internalNote ? "internal" : "public",
            body: message.trim(),

            attachments: uploadedAttachments.map((file) => ({
                fileName: file.fileName,
                fileUrl: file.fileUrl,
                mimeType: file.mimeType,
                fileSize: file.fileSize
            })),

            source: "web"
        });

    } catch (error) {
        await cleanupUploadedFiles(uploadedAttachments);
        throw error;
    }

    logTime("Message database creation", started);

    // 9. UPDATE TICKET
    started = Date.now();

    ticket.lastMessageAt = new Date();

    await ticket.save();

    logTime("Ticket save", started);

    // 10. CREATE TICKET ACTIVITY
    started = Date.now();

    await TicketActivity.create({
        ticketId: ticket._id,
        actorId: user._id,

        action: internalNote
            ? "internal_note_added"
            : "message_sent",

        oldValue: null,

        newValue: {
            messageId: newMessage._id,
            messageType: internalNote ? "internal" : "public"
        },

        metadata: {
            senderRole: user.role,
            source: "web",
            attachmentCount: uploadedAttachments.length
        }
    });

    logTime("Activity creation", started);

    // 11. BACKGROUND NOTIFICATION
    if (!internalNote) {
        runInBackground(
            () => createReplyNotification(ticket, user),
            "Ticket reply notification"
        );
    }

    // 12. QUEUE EMAIL IN BACKGROUND
    if (
        !internalNote &&
        ["customer", "agent", "admin"].includes(user.role)
    ) {
        runInBackground(
            () => queueReplyEmailInBackground(ticket, newMessage, user),
            "Reply email"
        );
    }

    logTime("Total message service time", requestStarted);

    return newMessage;
};

// GET TICKET MESSAGES
export const getTicketMessages = async (ticketId, user) => {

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

    const isOwner =
        ticket.requesterId.toString() === user._id.toString();

    const isAssignedAgent =
        ticket.assignedTo?.toString() === user._id.toString();

    const isAdmin = user.role === "admin";

    if (!isOwner && !isAssignedAgent && !isAdmin) {
        const error = new Error("Access denied");
        error.statusCode = 403;
        throw error;
    }

    const filter = { ticketId };

    if (user.role === "customer") {
        filter.type = "public";
    }

    const messages = await TicketMessage.find(filter)
        .populate("senderId", "name email role")
        .sort({ createdAt: 1 });

    return messages;
};
