const escapeHtml = (value = "") => {
    return String(value).replace(/[&<>"']/g, (char) => {
        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };

        return entities[char];
    });
};

const customerReplyTemplate = (ticket, message, sender) => {
    const safeMessage = escapeHtml(message.body);
    const safeSubject = escapeHtml(ticket.subject);
    const safeTicketNumber = escapeHtml(ticket.ticketNumber);
    const safeSender = escapeHtml(sender.name || sender.email);

    return {
        subject: `New Reply - ${ticket.ticketNumber}`,

        text: `
Hello,

Our support team has replied to your ticket.

Ticket Number: ${ticket.ticketNumber}
Subject: ${ticket.subject}

Reply from ${sender.name || sender.email}:

${message.body}

Thank you,
BitMax Support Team
        `,

        html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; color: #333;">
            <h2 style="color: #2563eb;">BitMax Support</h2>
            <p>Hello,</p>
            <p>Our support team has replied to your ticket.</p>

            <div style="background: #f3f4f6; padding: 15px; border-radius: 8px;">
                <p><strong>Ticket Number:</strong> ${safeTicketNumber}</p>
                <p><strong>Subject:</strong> ${safeSubject}</p>
                <p><strong>Reply from:</strong> ${safeSender}</p>
                <p><strong>Message:</strong></p>
                <p style="white-space: pre-wrap;">${safeMessage}</p>
            </div>

            <p>Please log in to the BitMax Support System to continue the conversation.</p>
            <p>Thank you,<br/><strong>BitMax Support Team</strong></p>
        </div>
        `
    };
};

export default customerReplyTemplate;