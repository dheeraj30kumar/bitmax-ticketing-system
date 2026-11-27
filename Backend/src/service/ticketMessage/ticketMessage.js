
import mongoose from "mongoose";
import TicketMessage from "../../modules/ticketMessage/ticketMessage.model.js";
import Ticket from "../../modules/ticket/ticket.model.js";
import ticketActivity from "../../modules/ticketActivity/ticketActivity.model.js";
import EmailEvent from "../../modules/email/emailEvent.model.js";
import customerReplyTemplate from "../../templates/email/customerReply.template.js";
import agentReplyTemplate from "../../templates/email/agentReply.template.js";
import uploadFile, {
    deleteUploadedFile
} from "../email/fileUpload.js";
import { createNotification } from "../notification/notification.js";

// Helper: Delete uploaded Cloudinary files
const cleanupUploadedFiles = async (files) => {
    for (const file of files) {
        try {
            await deleteUploadedFile(
                file.publicId,
                file.resourceType
            );
        } catch (cleanupError) {
            console.error(
                "Cloudinary cleanup failed:",
                cleanupError.message
            );
        }
    }
};

// CREATE TICKET MESSAGE
export const createMessage = async (data, user, files = []) => {
    const { ticketId, message, isInternal } = data;

    // 1. Validate ticket ID
    if (!ticketId || !mongoose.Types.ObjectId.isValid(ticketId)) {
        const error = new Error("Valid ticket ID is required");
        error.statusCode = 400;
        throw error;
    }

    // 2. Validate message
    if (!message || typeof message !== "string" || !message.trim()) {
        const error = new Error("Message is required");
        error.statusCode = 400;
        throw error;
    }

    // 3. Validate attachment count
    if (!Array.isArray(files) || files.length > 5) {
        const error = new Error("Maximum 5 attachments are allowed");
        error.statusCode = 400;
        throw error;
    }

    // 4. Find ticket
    const ticket = await Ticket.findById(ticketId);

    if (!ticket) {
        const error = new Error("Ticket not found");
        error.statusCode = 404;
        throw error;
    }

    // 5. Check user permissions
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

    // 6. Only agent and admin can create internal notes
    const internalNote =
        isInternal === true || isInternal === "true";

    if (internalNote && !isAdmin && user.role !== "agent") {
        const error = new Error(
            "Only agents and admins can create internal notes"
        );
        error.statusCode = 403;
        throw error;
    }

    // 7. Upload attachments to Cloudinary
    const uploadedAttachments = [];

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
        // Remove files uploaded before a later upload failed
        await cleanupUploadedFiles(uploadedAttachments);
        throw error;
    }

    // 8. Create ticket message
    let newMessage;

    try {
        newMessage = await TicketMessage.create({
            ticketId,
            senderId: user._id,
            senderEmail: user.email,
            senderRole: user.role,
            type: internalNote ? "internal" : "public",
            body: message.trim(),

            // Store only fields defined in the attachment schema
            attachments: uploadedAttachments.map((file) => ({
                fileName: file.fileName,
                fileUrl: file.fileUrl,
                mimeType: file.mimeType,
                fileSize: file.fileSize
            })),

            source: "web"
        });
    } catch (error) {
        // Remove uploaded files if message creation fails
        await cleanupUploadedFiles(uploadedAttachments);
        throw error;
    }

    // 9. Update ticket last message time
    ticket.lastMessageAt = new Date();
    await ticket.save();

    // 10. Create ticket activity
    await ticketActivity.create({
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
    // 10.1 CREATE IN-APP NOTIFICATION FOR PUBLIC REPLIES
if (!internalNote) {
    try {
        let recipientId = null;
        let notificationTitle = "";
        let notificationMessage = "";

        if (user.role === "customer" && ticket.assignedTo) {
            // Notify assigned agent about customer reply
            recipientId = ticket.assignedTo;
            notificationTitle = "New Customer Reply";
            notificationMessage =
                `Customer replied to ticket ${ticket.ticketNumber}: ${ticket.subject}`;
        } else if (
            user.role === "agent" ||
            user.role === "admin"
        ) {
            // Notify customer about agent/admin reply
            recipientId = ticket.requesterId;
            notificationTitle = "New Ticket Reply";
            notificationMessage =
                `A support team member replied to your ticket ${ticket.ticketNumber}: ${ticket.subject}`;
        }

        // Avoid notifying the sender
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
    } catch (notificationError) {
        console.error(
            "Ticket reply notification failed:",
            notificationError.message
        );
    }
}
// 10.2 SEND EMAIL TO ASSIGNED AGENT FOR CUSTOMER REPLIES
if (
    !internalNote &&
    user.role === "customer" &&
    ticket.assignedTo
) {
    try {
        const { default: sendEmail } = await import("../email/email.js");

        const agent = await User.findById(ticket.assignedTo);

        if (agent && agent.isActive && agent.email) {
            const emailEvent = await EmailEvent.create({
                ticketId: ticket._id,
                messageId: newMessage._id,
                direction: "outbound",
                status: "pending"
            });

            try {
                const emailContent = agentReplyTemplate(
                    ticket,
                    newMessage,
                    user
                );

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

                console.log("Customer reply email sent to agent:", agent.email);

            } catch (emailError) {
                await EmailEvent.findByIdAndUpdate(emailEvent._id, {
                    status: "failed",
                    error: emailError.message,
                    processedAt: new Date()
                });

                console.error("Agent reply email failed:", emailError.message);
            }
        }
    } catch (eventError) {
        console.error("Agent reply email event logging failed:", eventError.message);
    }
}
    // 11. Send email to customer for public agent/admin replies only
    if (
        !internalNote &&
        (user.role === "agent" || user.role === "admin")
    ) {
        try {
            const { default: sendEmail } = await import("../email/email.js");

            const emailEvent = await EmailEvent.create({
                ticketId: ticket._id,
                messageId: newMessage._id,
                direction: "outbound",
                status: "pending"
            });

            try {
                const emailContent = customerReplyTemplate(
                    ticket,
                    newMessage,
                    user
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
                    "Customer reply email sent:",
                    ticket.requesterEmail
                );
            } catch (emailError) {
                await EmailEvent.findByIdAndUpdate(emailEvent._id, {
                    status: "failed",
                    error: emailError.message,
                    processedAt: new Date()
                });

                console.error(
                    "Customer reply email failed:",
                    emailError.message
                );
            }
        } catch (eventError) {
            console.error(
                "Customer reply email event logging failed:",
                eventError.message
            );
        }
    }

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

    // Customers can only see public messages
    const filter = { ticketId };

    if (user.role === "customer") {
        filter.type = "public";
    }

    const messages = await TicketMessage.find(filter)
        .populate("senderId", "name email role")
        .sort({ createdAt: 1 });

    return messages;
};
