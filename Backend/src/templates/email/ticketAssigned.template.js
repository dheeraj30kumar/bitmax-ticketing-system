const ticketAssignedTemplate = (ticket, agent) => {
    return {
        subject: `New Ticket Assigned - ${ticket.ticketNumber}`,

        text: `
Hello ${agent.name || "Agent"},

A support ticket has been assigned to you.

Ticket Number: ${ticket.ticketNumber}
Subject: ${ticket.subject}
Priority: ${ticket.priority}
Status: ${ticket.status}

Description:
${ticket.description}

Please log in to the BitMax Support System to review and respond to this ticket.

Thank you,
BitMax Support Team
        `,

        html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; color: #333;">
            <h2 style="color: #2563eb;">BitMax Support</h2>

            <p>Hello ${agent.name || "Agent"},</p>

            <p>A new support ticket has been assigned to you.</p>

            <div style="background: #f3f4f6; padding: 15px; border-radius: 8px;">
                <p><strong>Ticket Number:</strong> ${ticket.ticketNumber}</p>
                <p><strong>Subject:</strong> ${ticket.subject}</p>
                <p><strong>Priority:</strong> ${ticket.priority}</p>
                <p><strong>Status:</strong> ${ticket.status}</p>
                <p><strong>Description:</strong></p>
                <p>${ticket.description}</p>
            </div>

            <p>Please log in to the BitMax Support System to review and respond to this ticket.</p>

            <p>Thank you,<br/><strong>BitMax Support Team</strong></p>
        </div>
        `
    };
};

export default ticketAssignedTemplate;