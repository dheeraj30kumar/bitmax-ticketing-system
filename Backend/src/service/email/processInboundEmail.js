import Ticket from "../../modules/ticket/ticket.model.js";
import TicketMessage from "../../modules/ticketMessage/ticketMessage.model.js";
import TicketActivity from "../../modules/ticketActivity/ticketActivity.model.js";
import EmailEvent from "../../modules/email/emailEvent.model.js";
import sanitizeHtml from "sanitize-html";
import uploadFile, { deleteUploadedFile } from "./fileUpload.js";

// CLEANUP UPLOADED FILES IF MESSAGE CREATION FAILS
const cleanupUploadedFiles = async (files) => {
    await Promise.allSettled(
        files.map((file) => {
            if (!file.publicId) return Promise.resolve();

            return deleteUploadedFile(
                file.publicId,
                file.resourceType
            );
        })
    );
};

export const processInboundEmail = async (email) => {
    const {
        messageId,
        from,
        subject,
        text,
        html,
        attachments = []
    } = email;

    let emailEvent;
    const uploadedAttachments = [];
    let ticketMessageCreated = false;

    try {
        // 1. VALIDATE REQUIRED DETAILS
        if (
            typeof messageId !== "string" ||
            !messageId.trim() ||
            typeof from !== "string" ||
            !from.trim() ||
            (!text && !html)
        ) {
            return {
                success: false,
                message: "Required email details are missing"
            };
        }

        const normalizedMessageId = messageId.trim();
        const normalizedFrom = from.trim().toLowerCase();

        const safeText = sanitizeHtml(text || html, {
            allowedTags: [],
            allowedAttributes: {},
            disallowedTagsMode: "discard"
        }).trim();

        if (!safeText) {
            return {
                success: false,
                message: "Email content is empty"
            };
        }

        // 2. VALIDATE ATTACHMENTS
        if (!Array.isArray(attachments) || attachments.length > 5) {
            return {
                success: false,
                message: "Maximum 5 attachments are allowed"
            };
        }

        // 3. FIND TICKET USING TICKET NUMBER
        const content = `${subject || ""} ${safeText}`;
        const ticketNumber = content.match(/TKT-\d+-\d+/i)?.[0];

        if (!ticketNumber) {
            return {
                success: false,
                message: "Ticket number not found"
            };
        }

        const ticket = await Ticket.findOne({
            ticketNumber: ticketNumber.toUpperCase()
        });

        if (!ticket) {
            return {
                success: false,
                message: "Ticket not found"
            };
        }

        // 4. VERIFY SENDER
        if (
            !ticket.requesterEmail ||
            ticket.requesterEmail.trim().toLowerCase() !== normalizedFrom
        ) {
            return {
                success: false,
                message: "Sender is not authorized for this ticket"
            };
        }

        // 5. CHECK FOR DUPLICATE MESSAGE
        const existingMessage = await TicketMessage.findOne({
            emailMessageId: normalizedMessageId
        });

        if (existingMessage) {
            if (
                existingMessage.ticketId.toString() !==
                ticket._id.toString()
            ) {
                return {
                    success: false,
                    message: "Email message is already linked to another ticket"
                };
            }

            // RECOVER EMAIL EVENT IF MESSAGE ALREADY EXISTS
            emailEvent = await EmailEvent.findOne({
                providerMessageId: normalizedMessageId
            });

            if (!emailEvent) {
                emailEvent = await EmailEvent.create({
                    providerMessageId: normalizedMessageId,
                    ticketId: ticket._id,
                    messageId: existingMessage._id,
                    direction: "inbound",
                    status: "processed",
                    processedAt: new Date()
                });
            } else {
                emailEvent.messageId = existingMessage._id;
                emailEvent.ticketId = ticket._id;
                emailEvent.status = "processed";
                emailEvent.error = null;
                emailEvent.processedAt = new Date();

                await emailEvent.save();
            }

            return {
                success: true,
                message: "Email was already added; processing state recovered",
                ticketNumber: ticket.ticketNumber,
                messageId: existingMessage._id
            };
        }

        // 6. CREATE OR RETRIEVE EMAIL EVENT
        emailEvent = await EmailEvent.findOne({
            providerMessageId: normalizedMessageId
        });

        if (emailEvent && emailEvent.status === "processed") {
            return {
                success: false,
                message: "Email already processed"
            };
        }

        if (emailEvent && emailEvent.status !== "failed") {
            return {
                success: false,
                message: "Email is already being processed"
            };
        }

        if (emailEvent) {
            emailEvent.status = "pending";
            emailEvent.error = null;
            emailEvent.ticketId = ticket._id;

            await emailEvent.save();
        } else {
            try {
                emailEvent = await EmailEvent.create({
                    providerMessageId: normalizedMessageId,
                    ticketId: ticket._id,
                    direction: "inbound",
                    status: "pending"
                });
            } catch (error) {
                if (error.code === 11000) {
                    return {
                        success: false,
                        message: "Email is already being processed"
                    };
                }

                throw error;
            }
        }

        // 7. UPLOAD EMAIL ATTACHMENTS
        for (const attachment of attachments) {
            if (
                !attachment.content ||
                !attachment.filename ||
                !attachment.contentType
            ) {
                throw new Error("Invalid email attachment");
            }

            const uploadedFile = await uploadFile(
                attachment.content,
                attachment.filename,
                attachment.contentType
            );

            uploadedAttachments.push(uploadedFile);
        }

        // 8. CREATE TICKET MESSAGE
        const ticketMessage = await TicketMessage.create({
            ticketId: ticket._id,
            senderId: ticket.requesterId,
            senderEmail: normalizedFrom,
            senderRole: "customer",
            type: "public",
            body: safeText,
            attachments: uploadedAttachments,
            source: "email",
            emailMessageId: normalizedMessageId
        });

        // MESSAGE HAS BEEN CREATED SUCCESSFULLY
        ticketMessageCreated = true;

        // 9. UPDATE TICKET AND REOPEN IF NECESSARY
        const oldStatus = ticket.status;

        const shouldReopen =
            oldStatus === "resolved" ||
            oldStatus === "closed";

        ticket.lastMessageAt = new Date();

        if (shouldReopen) {
            ticket.status = "reopened";
            ticket.resolvedAt = null;
            ticket.closedAt = null;

            // PREVENT DUPLICATE ACTIVITY
            const existingActivity = await TicketActivity.findOne({
                ticketId: ticket._id,
                actorId: ticket.requesterId,
                action: "status_changed",
                "metadata.messageId": normalizedMessageId
            });

            if (!existingActivity) {
                await TicketActivity.create({
                    ticketId: ticket._id,
                    actorId: ticket.requesterId,
                    action: "status_changed",
                    oldValue: oldStatus,
                    newValue: "reopened",
                    metadata: {
                        source: "email",
                        messageId: normalizedMessageId
                    }
                });
            }
        }

        await ticket.save();

        // 10. MARK EMAIL EVENT AS PROCESSED
        emailEvent.messageId = ticketMessage._id;
        emailEvent.status = "processed";
        emailEvent.error = null;
        emailEvent.processedAt = new Date();

        await emailEvent.save();

        return {
            success: true,
            message: "Inbound email processed successfully",
            ticketNumber: ticket.ticketNumber,
            messageId: ticketMessage._id,
            attachmentCount: uploadedAttachments.length
        };

    } catch (error) {
        // 11. CLEAN UP FILES ONLY IF MESSAGE WAS NOT CREATED
        if (!ticketMessageCreated) {
            await cleanupUploadedFiles(uploadedAttachments);
        }

        // 12. MARK EMAIL EVENT AS FAILED
        if (emailEvent) {
            try {
                emailEvent.status = "failed";
                emailEvent.error = error.message;

                await emailEvent.save();
            } catch (eventError) {
                console.error(
                    "Failed to update EmailEvent:",
                    eventError.message
                );
            }
        }

        console.error(
            "Inbound email processing failed:",
            error.message
        );

        throw error;
    }
};