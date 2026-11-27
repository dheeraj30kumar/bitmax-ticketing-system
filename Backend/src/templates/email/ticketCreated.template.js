const ticketCreatedTemplate = (ticket) => {
    return {
        subject: `Ticket Created - ${ticket.ticketNumber}`,

        text: `
Hello,

Your support ticket has been created successfully.

Ticket Number: ${ticket.ticketNumber}
Subject: ${ticket.subject}
Priority: ${ticket.priority}
Status: ${ticket.status}

Our support team will review your request shortly.

Thank you,
BitMax Support Team
        `,

        html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; color: #333;">

            <h2 style="color: #2563eb;">BitMax Support</h2>

            <p>Hello,</p>

            <p>Your support ticket has been created successfully.</p>

            <div style="background: #f3f4f6; padding: 15px; border-radius: 8px;">

                <p><strong>Ticket Number:</strong> ${ticket.ticketNumber}</p>

                <p><strong>Subject:</strong> ${ticket.subject}</p>

                <p><strong>Priority:</strong> ${ticket.priority}</p>

                <p><strong>Status:</strong> ${ticket.status}</p>

            </div>

            <p>Our support team will review your request shortly.</p>

            <p>Thank you,<br/>
            <strong>BitMax Support Team</strong></p>

        </div>
        `
    };
};

export default ticketCreatedTemplate;