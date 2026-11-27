import API from "../../services/api";

// CREATE TICKET
export const createTicket = async (ticketData) => {
  const response = await API.post("/tickets", ticketData);
  return response.data;
};
// GET ALL TICKETS
export const getTickets = async () => {
  const response = await API.get("/tickets");
  return response.data;
};
// GET TICKET BY ID
export const getTicketById = async (ticketId) => {
  const response = await API.get(`/tickets/${ticketId}`);
  return response.data;
};
// UPDATE TICKET
export const updateTicket = async (ticketId, ticketData) => {
  const response = await API.put(`/tickets/${ticketId}`, ticketData);
  return response.data;
};

// UPDATE TICKET STATUS
export const updateTicketStatus = async (ticketId, status) => {
  const response = await API.patch(`/tickets/${ticketId}/status`, {
    status,
  });
  return response.data;
};
// ASSIGN TICKET TO AGENT
export const assignTicket = async (ticketId, agentId) => {
  const response = await API.patch(`/tickets/${ticketId}/assign`, {
    agentId,
  });

  return response.data;
};
// RESOLVE TICKET
export const resolveTicket = async (ticketId) => {
  const response = await API.patch(`/tickets/${ticketId}/resolve`);
  return response.data;
};

// REOPEN TICKET
export const reopenTicket = async (ticketId) => {
  const response = await API.patch(`/tickets/${ticketId}/reopen`);
  return response.data;
};

// CLOSE TICKET
export const closeTicket = async (ticketId) => {
  const response = await API.patch(`/tickets/${ticketId}/close`);
  return response.data;
};
// GET TICKET MESSAGES
export const getTicketMessages = async (ticketId) => {
  const response = await API.get(`/ticket-messages/${ticketId}`);
  return response.data;
};

// SEND TICKET MESSAGE
export const sendTicketMessage = async (formData) => {
  const response = await API.post("/ticket-messages", formData, {
    headers: {
      "Content-Type": undefined,
    },
  });

  return response.data;
};
// GET TICKET ACTIVITIES
export const getTicketActivities = async (ticketId) => {
  const response = await API.get(`/ticket-activities/${ticketId}`);
  return response.data;
};