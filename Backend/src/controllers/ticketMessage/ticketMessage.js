import * as ticketMessageService from "../../service/ticketMessage/ticketMessage.js";

// CREATE TICKET MESSAGE
export const createMessage = async (req, res, next) => {
    try {
        const message = await ticketMessageService.createMessage(
            req.body || {},
            req.user,
            req.files || []
        );

        return res.status(201).json({
            success: true,
            message: "Message sent successfully",
            data: message.toObject()
        });
    } catch (error) {
        next(error);
    }
};


// GET TICKET MESSAGES
export const getTicketMessages = async (req, res, next) => {
    try {
        const messages = await ticketMessageService.getTicketMessages(
            req.params.ticketId,
            req.user
        );

        return res.status(200).json({
            success: true,
            count: messages.length,
            messages: messages.map((message) => message.toObject())
        });
    } catch (error) {
        next(error);
    }
};