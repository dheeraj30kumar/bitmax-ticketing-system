
import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { Link, useParams } from "react-router-dom";
import MainLayout from "../../components/layout/MainLayout";

import {
  getTicketById,
  updateTicket,
  resolveTicket,
  reopenTicket,
  closeTicket,
  getTicketMessages,
  sendTicketMessage,
  getTicketActivities,
  assignTicket,
} from "../../features/tickets/ticketService";

import { getUsers } from "../../features/users/userService";

function TicketDetails() {
  const { id } = useParams();
  const currentUser = useSelector((state) => state.auth.user);

  const userRole = currentUser?.role;
  const isAdmin = userRole === "admin";
  const canAddInternalNote = userRole === "agent" || isAdmin;

  const [ticket, setTicket] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedPriority, setSelectedPriority] = useState("medium");
  const [updating, setUpdating] = useState(false);

  // AGENT ASSIGNMENT
  const [agents, setAgents] = useState([]);
  const [selectedAgent, setSelectedAgent] = useState("");
  const [loadingAgents, setLoadingAgents] = useState(false);
  const [assigning, setAssigning] = useState(false);
  const [assignmentMessage, setAssignmentMessage] = useState("");
  const [assignmentError, setAssignmentError] = useState("");

  // TICKET MESSAGES
  const [messages, setMessages] = useState([]);
  const [loadingMessages, setLoadingMessages] = useState(true);
  const [messageText, setMessageText] = useState("");
  const [sendingMessage, setSendingMessage] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [isInternal, setIsInternal] = useState(false);

  // TICKET ACTIVITIES
  const [activities, setActivities] = useState([]);
  const [loadingActivities, setLoadingActivities] = useState(true);
  const [activityError, setActivityError] = useState("");
  const [messageError, setMessageError] = useState("");

  // FETCH TICKET
  useEffect(() => {
    const fetchTicket = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getTicketById(id);

        if (response.success) {
          setTicket(response.ticket);
          setSelectedPriority(response.ticket.priority);
          setSelectedAgent(response.ticket.assignedTo?._id || "");
        } else {
          setError(response.message || "Failed to load ticket");
        }
      } catch (err) {
        setError(
          err.response?.data?.message || "Failed to load ticket details"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchTicket();
  }, [id]);

  // FETCH ACTIVE AGENTS
  const fetchAgents = async () => {
    if (!isAdmin) return;

    try {
      setLoadingAgents(true);

      const response = await getUsers({
        page: 1,
        limit: 100,
        role: "agent",
        isActive: true,
      });

      if (response.success) {
        setAgents(response.users || []);
      }
    } catch (err) {
      setAssignmentError(
        err.response?.data?.message || "Failed to load agents"
      );
    } finally {
      setLoadingAgents(false);
    }
  };

  useEffect(() => {
    fetchAgents();
  }, [isAdmin]);

  // FETCH TICKET MESSAGES
  const fetchMessages = async () => {
    try {
      setLoadingMessages(true);
      setMessageError("");

      const response = await getTicketMessages(id);

      if (response.success) {
        setMessages(response.messages || []);
      } else {
        setMessageError(response.message || "Failed to load messages");
      }
    } catch (err) {
      setMessageError(
        err.response?.data?.message || "Failed to load ticket messages"
      );
    } finally {
      setLoadingMessages(false);
    }
  };

  // FETCH TICKET ACTIVITIES
  const fetchActivities = async () => {
    try {
      setLoadingActivities(true);
      setActivityError("");

      const response = await getTicketActivities(id);

      if (response.success) {
        setActivities(response.activities || []);
      } else {
        setActivityError(
          response.message || "Failed to load ticket activities"
        );
      }
    } catch (err) {
      setActivityError(
        err.response?.data?.message || "Failed to load ticket activities"
      );
    } finally {
      setLoadingActivities(false);
    }
  };

  useEffect(() => {
    fetchMessages();
    fetchActivities();
  }, [id]);

  // ASSIGN TICKET
  const handleAssignAgent = async () => {
    if (!selectedAgent) {
      setAssignmentError("Please select an agent.");
      return;
    }

    try {
      setAssigning(true);
      setAssignmentError("");
      setAssignmentMessage("");

      const response = await assignTicket(id, selectedAgent);

      if (response.success) {
        setTicket(response.ticket);
        setSelectedAgent(response.ticket.assignedTo?._id || selectedAgent);

        setAssignmentMessage(
          response.message || "Ticket assigned successfully!"
        );

        await fetchActivities();
      }
    } catch (err) {
      setAssignmentError(
        err.response?.data?.message || "Failed to assign ticket"
      );
    } finally {
      setAssigning(false);
    }
  };

  // SEND TICKET MESSAGE
  const handleSendMessage = async (e) => {
    e.preventDefault();

    if (!messageText.trim()) return;

    try {
      setSendingMessage(true);
      setMessageError("");

      const formData = new FormData();

      formData.append("ticketId", id);
      formData.append("message", messageText);
      formData.append("isInternal", isInternal ? "true" : "false");

      selectedFiles.forEach((file) => {
        formData.append("attachments", file);
      });

      const response = await sendTicketMessage(formData);

      if (response.success) {
        setMessages((prev) => [...prev, response.data]);

        setMessageText("");
        setSelectedFiles([]);
        setIsInternal(false);
        e.target.reset();

        await fetchActivities();
      }
    } catch (err) {
      setMessageError(
        err.response?.data?.message || "Failed to send message"
      );
    } finally {
      setSendingMessage(false);
    }
  };

  // UPDATE PRIORITY
  const handlePriorityUpdate = async () => {
    try {
      setUpdating(true);

      const response = await updateTicket(id, {
        priority: selectedPriority,
      });

      if (response.success) {
        setTicket(response.ticket);
        setSelectedPriority(response.ticket.priority);

        await fetchActivities();

        alert("Ticket priority updated successfully!");
      }
    } catch (err) {
      alert(
        err.response?.data?.message || "Failed to update ticket priority"
      );
    } finally {
      setUpdating(false);
    }
  };

  // UPDATE STATUS
  const handleStatusAction = async (action) => {
    try {
      setUpdating(true);

      let response;

      if (action === "resolve") {
        response = await resolveTicket(id);
      } else if (action === "reopen") {
        response = await reopenTicket(id);
      } else if (action === "close") {
        response = await closeTicket(id);
      }

      if (response?.success) {
        setTicket(response.ticket);

        await fetchActivities();

        alert(`Ticket ${action}d successfully!`);
      }
    } catch (err) {
      alert(
        err.response?.data?.message || `Failed to ${action} ticket`
      );
    } finally {
      setUpdating(false);
    }
  };

  return (
    <MainLayout>
      <div className="mx-auto max-w-4xl space-y-6">
        <Link
          to="/tickets"
          className="text-sm text-blue-600 hover:underline"
        >
          ← Back to Tickets
        </Link>

        <h1 className="text-2xl font-bold text-gray-800">
          Ticket Details
        </h1>

        {ticket && (
          <div className="flex flex-wrap gap-3">
            {ticket.status !== "resolved" &&
              ticket.status !== "closed" && (
                <button
                  onClick={() => handleStatusAction("resolve")}
                  disabled={updating}
                  className="rounded-lg bg-green-600 px-4 py-2 text-sm text-white hover:bg-green-700 disabled:opacity-50"
                >
                  Resolve Ticket
                </button>
              )}

            {ticket.status === "resolved" && (
              <button
                onClick={() => handleStatusAction("reopen")}
                disabled={updating}
                className="rounded-lg bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700 disabled:opacity-50"
              >
                Reopen Ticket
              </button>
            )}

            {ticket.status !== "closed" && (
              <button
                onClick={() => handleStatusAction("close")}
                disabled={updating}
                className="rounded-lg bg-red-600 px-4 py-2 text-sm text-white hover:bg-red-700 disabled:opacity-50"
              >
                Close Ticket
              </button>
            )}
          </div>
        )}

        {/* TICKET INFORMATION */}
        <div className="rounded-xl bg-white p-6 shadow-sm">
          {loading ? (
            <p className="text-center text-gray-500">
              Loading ticket details...
            </p>
          ) : error ? (
            <p className="text-center text-red-500">{error}</p>
          ) : ticket ? (
            <div className="space-y-5">
              <div>
                <p className="text-sm text-gray-500">Ticket Number</p>
                <p className="font-semibold text-gray-800">
                  {ticket.ticketNumber}
                </p>
              </div>

              <div>
                <p className="text-sm text-gray-500">Subject</p>
                <p className="font-semibold text-gray-800">
                  {ticket.subject}
                </p>
              </div>

              <div>
                <p className="text-sm text-gray-500">Description</p>
                <p className="whitespace-pre-wrap text-gray-700">
                  {ticket.description}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <p className="text-sm text-gray-500">Status</p>
                  <p className="font-medium capitalize text-gray-800">
                    {ticket.status}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-gray-500">Priority</p>

                  <div className="mt-2 flex items-center gap-3">
                    <select
                      value={selectedPriority}
                      onChange={(e) =>
                        setSelectedPriority(e.target.value)
                      }
                      className="rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
                    >
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                      <option value="urgent">Urgent</option>
                    </select>

                    <button
                      onClick={handlePriorityUpdate}
                      disabled={
                        updating ||
                        selectedPriority === ticket.priority
                      }
                      className="rounded-lg bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {updating ? "Saving..." : "Save"}
                    </button>
                  </div>
                </div>

                <div>
                  <p className="text-sm text-gray-500">Category</p>
                  <p className="font-medium text-gray-800">
                    {ticket.category?.name || "N/A"}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-gray-500">Assigned Agent</p>

                  <p className="font-medium text-gray-800">
                    {ticket.assignedTo?.name ||
                      ticket.assignedTo?.email ||
                      "Not Assigned"}
                  </p>
                </div>

                {/* ADMIN AGENT ASSIGNMENT */}
                {isAdmin && (
                  <div className="sm:col-span-2 rounded-lg border border-blue-100 bg-blue-50 p-4">
                    <h3 className="mb-3 font-semibold text-gray-800">
                      Assign / Change Agent
                    </h3>

                    <div className="flex flex-col gap-3 sm:flex-row">
                      <select
                        value={selectedAgent}
                        onChange={(e) =>
                          setSelectedAgent(e.target.value)
                        }
                        disabled={loadingAgents || assigning}
                        className="flex-1 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500"
                      >
                        <option value="">
                          {loadingAgents
                            ? "Loading agents..."
                            : "Select an agent"}
                        </option>

                        {agents.map((agent) => (
                          <option key={agent._id} value={agent._id}>
                            {agent.name} ({agent.email})
                          </option>
                        ))}
                      </select>

                      <button
                        type="button"
                        onClick={handleAssignAgent}
                        disabled={
                          assigning ||
                          loadingAgents ||
                          !selectedAgent ||
                          selectedAgent === ticket.assignedTo?._id
                        }
                        className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {assigning ? "Assigning..." : "Assign Agent"}
                      </button>
                    </div>

                    {agents.length === 0 && !loadingAgents && (
                      <p className="mt-2 text-sm text-amber-700">
                        No active agents found. Add or activate an agent
                        in User Management.
                      </p>
                    )}

                    {assignmentMessage && (
                      <p className="mt-3 text-sm text-green-700">
                        {assignmentMessage}
                      </p>
                    )}

                    {assignmentError && (
                      <p className="mt-3 text-sm text-red-600">
                        {assignmentError}
                      </p>
                    )}
                  </div>
                )}

                <div>
                  <p className="text-sm text-gray-500">Created At</p>
                  <p className="font-medium text-gray-800">
                    {ticket.createdAt
                      ? new Date(ticket.createdAt).toLocaleString()
                      : "N/A"}
                  </p>
                </div>
              </div>
            </div>
          ) : null}
        </div>

        {/* ACTIVITY TIMELINE */}
        <div className="rounded-xl bg-white p-6 shadow-sm">
          <h2 className="mb-5 text-xl font-bold text-gray-800">
            Activity Timeline
          </h2>

          {loadingActivities ? (
            <p className="text-center text-gray-500">
              Loading activities...
            </p>
          ) : activityError ? (
            <p className="text-center text-red-500">
              {activityError}
            </p>
          ) : activities.length === 0 ? (
            <p className="text-center text-gray-500">
              No activities found for this ticket.
            </p>
          ) : (
            <div className="space-y-5">
              {activities.map((activity) => (
                <div
                  key={activity._id}
                  className="flex gap-3 border-l-2 border-blue-200 pl-4"
                >
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold capitalize text-gray-800">
                      {activity.action?.replace(/_/g, " ")}
                    </p>

                    <p className="mt-1 text-sm text-gray-600">
                      By:{" "}
                      {activity.actorId?.name ||
                        activity.actorId?.email ||
                        "System"}

                      {activity.actorId?.role && (
                        <span className="ml-2 capitalize text-gray-400">
                          ({activity.actorId.role})
                        </span>
                      )}
                    </p>

                    <p className="mt-1 text-xs text-gray-400">
                      {activity.createdAt
                        ? new Date(activity.createdAt).toLocaleString()
                        : "Date unavailable"}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* TICKET CONVERSATION */}
        <div className="rounded-xl bg-white p-6 shadow-sm">
          <h2 className="mb-5 text-xl font-bold text-gray-800">
            Ticket Conversation
          </h2>

          <div className="mb-6 space-y-4">
            {loadingMessages ? (
              <p className="text-center text-gray-500">
                Loading messages...
              </p>
            ) : messageError ? (
              <p className="text-center text-red-500">
                {messageError}
              </p>
            ) : messages.length === 0 ? (
              <p className="text-center text-gray-500">
                No messages yet. Start the conversation.
              </p>
            ) : (
              messages.map((message) => (
                <div
                  key={message._id}
                  className="rounded-lg border border-gray-200 p-4"
                >
                  <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="font-semibold text-gray-800">
                        {message.senderId?.name || message.senderEmail}
                      </span>

                      <span className="ml-2 text-xs capitalize text-gray-500">
                        {message.senderRole}
                      </span>
                    </div>

                    <span className="text-xs text-gray-500">
                      {new Date(message.createdAt).toLocaleString()}
                    </span>
                  </div>

                  {message.type === "internal" && (
                    <p className="mb-2 text-xs font-semibold text-orange-600">
                      Internal Note
                    </p>
                  )}

                  <p className="whitespace-pre-wrap text-sm text-gray-700">
                    {message.body}
                  </p>

                  {message.attachments?.length > 0 && (
                    <div className="mt-3 space-y-2">
                      {message.attachments.map((file) => (
                        <a
                          key={file._id || file.fileUrl}
                          href={file.fileUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="block text-sm text-blue-600 hover:underline"
                        >
                          📎 {file.fileName}
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>

          {/* SEND MESSAGE FORM */}
          <form onSubmit={handleSendMessage} className="space-y-3">
            {canAddInternalNote && (
              <div className="flex items-center gap-3">
                <label className="text-sm font-medium text-gray-700">
                  Message Type:
                </label>

                <select
                  value={isInternal ? "internal" : "public"}
                  onChange={(e) =>
                    setIsInternal(e.target.value === "internal")
                  }
                  className="rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
                >
                  <option value="public">Public Reply</option>
                  <option value="internal">Internal Note</option>
                </select>
              </div>
            )}

            <textarea
              value={messageText}
              onChange={(e) => setMessageText(e.target.value)}
              placeholder="Type your message..."
              rows={4}
              className="w-full rounded-lg border border-gray-300 p-3 text-sm outline-none focus:border-blue-500"
            />

            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">
                  Attach Files (Maximum 5)
                </label>

                <input
                  type="file"
                  multiple
                  onChange={(e) => {
                    const files = Array.from(e.target.files);

                    if (files.length > 5) {
                      alert("You can upload a maximum of 5 files.");
                    }

                    setSelectedFiles(files.slice(0, 5));
                  }}
                  className="block w-full text-sm text-gray-600"
                />

                {selectedFiles.length > 0 && (
                  <p className="text-sm text-gray-500">
                    {selectedFiles.length} file(s) selected
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={sendingMessage || !messageText.trim()}
                className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {sendingMessage ? "Sending..." : "Send Message"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </MainLayout>
  );
}

export default TicketDetails;
