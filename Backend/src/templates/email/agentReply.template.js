
const agentReplyTemplate = (ticket, message, user) => {
    const safe = (value = "") =>
        String(value).replace(/[&<>"']/g, (char) => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        })[char]);

    return {
        subject: `New Customer Reply - ${ticket.ticketNumber}`,

        text: `
Hello,

A customer has replied to a ticket assigned to you.

Ticket: ${ticket.ticketNumber}
Subject: ${ticket.subject}
Customer: ${user.name || user.email}

Message:
${message.body}

Please log in to BitMax to respond.

Regards,
BitMax Support Team
        `,

        html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 24px; border: 1px solid #e5e7eb; border-radius: 10px;">
            <h2 style="color: #2563eb;">New Customer Reply</h2>

            <p>Hello ${safe(user.name || "Agent")},</p>

            <p>A customer has replied to a ticket assigned to you.</p>

            <div style="background: #f3f4f6; padding: 16px; border-radius: 8px;">
                <p><strong>Ticket:</strong> ${safe(ticket.ticketNumber)}</p>
                <p><strong>Subject:</strong> ${safe(ticket.subject)}</p>
                <p><strong>Customer:</strong> ${safe(user.name || user.email)}</p>
            </div>

            <h3>Customer Message</h3>
            <div style="background: #f9fafb; padding: 16px; border-left: 4px solid #2563eb;">
                ${safe(message.body).replace(/\n/g, "<br>")}
            </div>

            <p>Please log in to BitMax to respond to this ticket.</p>

            <p>Regards,<br><strong>BitMax Support Team</strong></p>
        </div>
        `
    };
};

export default agentReplyTemplate;
