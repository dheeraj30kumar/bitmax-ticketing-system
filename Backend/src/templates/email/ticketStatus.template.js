const ticketStatusTemplate = (ticket, oldStatus, newStatus) => {
    const messages = {
        resolved: "Your support ticket has been resolved.",
        closed: "Your support ticket has been closed.",
        reopened: "Your support ticket has been reopened."
    };

    return {
        subject: `Ticket ${newStatus.toUpperCase()} - ${ticket.ticketNumber}`,

        text: `
Hello,

${messages[newStatus]}

Ticket Number: ${ticket.ticketNumber}
Subject: ${ticket.subject}
Previous Status: ${oldStatus}
Current Status: ${newStatus}

Thank you,
BitMax Support Team
        `,

        html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; color: #333;">
            <h2 style="color: #2563eb;">BitMax Support</h2>

            <p>Hello,</p>

            <p>${messages[newStatus]}</p>

            <div style="background: #f3f4f6; padding: 15px; border-radius: 8px;">
                <p><strong>Ticket Number:</strong> ${ticket.ticketNumber}</p>
                <p><strong>Subject:</strong> ${ticket.subject}</p>
                <p><strong>Previous Status:</strong> ${oldStatus}</p>
                <p><strong>Current Status:</strong> ${newStatus}</p>
            </div>

            <p>Thank you,<br/><strong>BitMax Support Team</strong></p>
        </div>
        `
    };
};

export default ticketStatusTemplate;