
import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Ticket,
  Clock,
  User,
  Tag,
  Calendar,
  CheckCircle2,
  RotateCcw,
  XCircle,
  Send,
  Paperclip,
  RefreshCw,
  Activity,
  MessageSquare,
  ShieldCheck,
  AlertCircle,
  FileText,
  UserRound,
} from "lucide-react";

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

const statusStyles = {
  open: "bg-blue-50 text-blue-700 ring-blue-200",
  pending: "bg-amber-50 text-amber-700 ring-amber-200",
  "in-progress": "bg-violet-50 text-violet-700 ring-violet-200",
  resolved: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  closed: "bg-gray-100 text-gray-600 ring-gray-200",
  reopened: "bg-orange-50 text-orange-700 ring-orange-200",
};

const priorityStyles = {
  low: "bg-slate-100 text-slate-600",
  medium: "bg-blue-50 text-blue-700",
  high: "bg-orange-50 text-orange-700",
  urgent: "bg-red-50 text-red-700",
};

const formatLabel = (value = "") =>
  value
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");

const formatDate = (date) =>
  date ? new Date(date).toLocaleString() : "N/A";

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

  // MESSAGES
  const [messages, setMessages] = useState([]);
  const [loadingMessages, setLoadingMessages] = useState(true);
  const [messageText, setMessageText] = useState("");
  const [sendingMessage, setSendingMessage] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [isInternal, setIsInternal] = useState(false);

  // ACTIVITIES
  const [activities, setActivities] = useState([]);
  const [loadingActivities, setLoadingActivities] = useState(true);
  const [activityError, setActivityError] = useState("");
  const [messageError, setMessageError] = useState("");

  // FETCH TICKET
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

  useEffect(() => {
    fetchTicket();
  }, [id]);

  // FETCH AGENTS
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

  // FETCH MESSAGES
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

  // FETCH ACTIVITIES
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

  // ASSIGN AGENT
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

  // SEND MESSAGE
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
        if (response.data) {
          setMessages((prev) => [...prev, response.data]);
        }

        setMessageText("");
        setSelectedFiles([]);
        setIsInternal(false);
        e.target.reset();

        fetchActivities();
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
      }
    } catch (err) {
      alert(err.response?.data?.message || `Failed to ${action} ticket`);
    } finally {
      setUpdating(false);
    }
  };

  // LOADING STATE
  if (loading) {
    return (
      <MainLayout>
        <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3">
          <RefreshCw size={28} className="animate-spin text-blue-600" />
          <p className="text-sm text-gray-500">
            Loading ticket details...
          </p>
        </div>
      </MainLayout>
    );
  }

  // ERROR STATE
  if (error || !ticket) {
    return (
      <MainLayout>
        <div className="mx-auto max-w-xl rounded-2xl border border-red-100 bg-white p-6 text-center shadow-sm sm:p-10">
          <AlertCircle
            size={36}
            className="mx-auto text-red-500"
          />
          <h2 className="mt-3 text-lg font-semibold text-gray-900">
            Unable to load ticket
          </h2>
          <p className="mt-2 break-words text-sm text-red-500">
            {error || "Ticket not found"}
          </p>
          <Link
            to="/tickets"
            className="mt-5 inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700"
          >
            <ArrowLeft size={16} />
            Back to Tickets
          </Link>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="mx-auto w-full min-w-0 max-w-7xl space-y-5 sm:space-y-6">

        {/* HEADER */}
        <div className="min-w-0">
          <Link
            to="/tickets"
            className="inline-flex items-center gap-2 text-sm font-medium text-gray-500 transition hover:text-blue-600"
          >
            <ArrowLeft size={16} />
            Back to Tickets
          </Link>

          <div className="mt-4 flex min-w-0 flex-col justify-between gap-4 lg:flex-row lg:items-center">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="break-all text-sm font-semibold text-blue-600">
                  {ticket.ticketNumber}
                </span>

                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset ${
                    statusStyles[ticket.status] ||
                    "bg-gray-100 text-gray-600 ring-gray-200"
                  }`}
                >
                  {formatLabel(ticket.status)}
                </span>

                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${
                    priorityStyles[ticket.priority] ||
                    "bg-gray-100 text-gray-600"
                  }`}
                >
                  {formatLabel(ticket.priority)} Priority
                </span>
              </div>

              <h1 className="mt-2 break-words text-xl font-bold tracking-tight text-gray-900 sm:text-2xl">
                {ticket.subject}
              </h1>

              <p className="mt-1 text-sm text-gray-500">
                Ticket details and customer conversation
              </p>
            </div>

            {/* STATUS ACTIONS */}
            <div className="flex w-full flex-wrap gap-2 sm:w-auto">
              {ticket.status !== "resolved" &&
                ticket.status !== "closed" && (
                  <button
                    onClick={() => handleStatusAction("resolve")}
                    disabled={updating}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-emerald-600 px-3 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-50 sm:flex-none sm:px-4"
                  >
                    <CheckCircle2 size={16} />
                    Resolve
                  </button>
                )}

              {ticket.status === "resolved" && (
                <button
                  onClick={() => handleStatusAction("reopen")}
                  disabled={updating}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-blue-600 px-3 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50 sm:flex-none sm:px-4"
                >
                  <RotateCcw size={16} />
                  Reopen
                </button>
              )}

              {ticket.status !== "closed" && (
                <button
                  onClick={() => handleStatusAction("close")}
                  disabled={updating}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg border border-red-200 bg-white px-3 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50 sm:flex-none sm:px-4"
                >
                  <XCircle size={16} />
                  Close
                </button>
              )}
            </div>
          </div>
        </div>

        {/* MAIN LAYOUT */}
        <div className="grid min-w-0 grid-cols-1 gap-5 xl:grid-cols-3">

          {/* LEFT COLUMN */}
          <div className="min-w-0 space-y-5 sm:space-y-6 xl:col-span-2">

            {/* TICKET INFORMATION */}
            <section className="min-w-0 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:p-6">
              <div className="mb-5 flex items-center gap-3 border-b border-gray-100 pb-4">
                <div className="rounded-xl bg-blue-50 p-2.5 text-blue-600">
                  <Ticket size={20} />
                </div>

                <div className="min-w-0">
                  <h2 className="font-semibold text-gray-900">
                    Ticket Information
                  </h2>
                  <p className="text-xs text-gray-500">
                    Overview of this support request
                  </p>
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                  Description
                </p>
                <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-7 text-gray-700">
                  {ticket.description}
                </p>
              </div>

              <div className="mt-6 grid grid-cols-1 gap-5 border-t border-gray-100 pt-5 sm:grid-cols-2">
                <div className="flex min-w-0 items-start gap-3">
                  <div className="shrink-0 rounded-lg bg-gray-50 p-2 text-gray-500">
                    <Tag size={17} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs text-gray-400">Category</p>
                    <p className="mt-1 break-words text-sm font-semibold text-gray-800">
                      {ticket.category?.name || "N/A"}
                    </p>
                  </div>
                </div>

                <div className="flex min-w-0 items-start gap-3">
                  <div className="shrink-0 rounded-lg bg-gray-50 p-2 text-gray-500">
                    <Calendar size={17} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs text-gray-400">Created At</p>
                    <p className="mt-1 break-words text-sm font-semibold text-gray-800">
                      {formatDate(ticket.createdAt)}
                    </p>
                  </div>
                </div>

                <div className="flex min-w-0 items-start gap-3">
                  <div className="shrink-0 rounded-lg bg-gray-50 p-2 text-gray-500">
                    <User size={17} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs text-gray-400">
                      Assigned Agent
                    </p>
                    <p className="mt-1 break-words text-sm font-semibold text-gray-800">
                      {ticket.assignedTo?.name ||
                        ticket.assignedTo?.email ||
                        "Not Assigned"}
                    </p>
                  </div>
                </div>

                <div className="flex min-w-0 items-start gap-3">
                  <div className="shrink-0 rounded-lg bg-gray-50 p-2 text-gray-500">
                    <Clock size={17} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs text-gray-400">
                      Last Updated
                    </p>
                    <p className="mt-1 break-words text-sm font-semibold text-gray-800">
                      {formatDate(ticket.updatedAt)}
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* CONVERSATION */}
            <section className="min-w-0 overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
              <div className="flex items-center justify-between gap-3 border-b border-gray-100 p-4 sm:p-6">
                <div className="flex min-w-0 items-center gap-3">
                  <div className="shrink-0 rounded-xl bg-indigo-50 p-2.5 text-indigo-600">
                    <MessageSquare size={20} />
                  </div>

                  <div className="min-w-0">
                    <h2 className="font-semibold text-gray-900">
                      Ticket Conversation
                    </h2>
                    <p className="text-xs text-gray-500">
                      {messages.length} message(s)
                    </p>
                  </div>
                </div>

                <button
                  onClick={fetchMessages}
                  disabled={loadingMessages}
                  className="shrink-0 rounded-lg border border-gray-200 p-2 text-gray-500 transition hover:bg-gray-50"
                  title="Refresh messages"
                >
                  <RefreshCw
                    size={16}
                    className={loadingMessages ? "animate-spin" : ""}
                  />
                </button>
              </div>

              <div className="max-h-[600px] space-y-4 overflow-y-auto overflow-x-hidden bg-gray-50/60 p-3 sm:p-6">
                {loadingMessages ? (
                  <p className="py-8 text-center text-sm text-gray-500">
                    Loading messages...
                  </p>
                ) : messageError ? (
                  <p className="py-8 text-center text-sm text-red-500">
                    {messageError}
                  </p>
                ) : messages.length === 0 ? (
                  <div className="py-10 text-center">
                    <MessageSquare
                      size={32}
                      className="mx-auto text-gray-300"
                    />
                    <p className="mt-3 text-sm text-gray-500">
                      No messages yet. Start the conversation.
                    </p>
                  </div>
                ) : (
                  messages.map((message) => (
                    <div
                      key={message._id}
                      className={`min-w-0 break-words rounded-xl border p-3 shadow-sm sm:p-4 ${
                        message.type === "internal"
                          ? "border-amber-200 bg-amber-50/70"
                          : "border-gray-100 bg-white"
                      }`}
                    >
                      <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
                        <div className="flex min-w-0 items-center gap-2">
                          <div className="shrink-0 rounded-full bg-blue-50 p-2 text-blue-600">
                            <UserRound size={16} />
                          </div>
                          <div className="min-w-0">
                            <p className="break-words text-sm font-semibold text-gray-900">
                              {message.senderId?.name ||
                                message.senderEmail ||
                                "Unknown User"}
                            </p>
                            <p className="text-xs capitalize text-gray-500">
                              {message.senderRole || "User"}
                            </p>
                          </div>
                        </div>

                        <span className="text-xs text-gray-400">
                          {formatDate(message.createdAt)}
                        </span>
                      </div>

                      {message.type === "internal" && (
                        <div className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-800">
                          <ShieldCheck size={13} />
                          Internal Note
                        </div>
                      )}

                      <p className="whitespace-pre-wrap break-words text-sm leading-6 text-gray-700">
                        {message.body}
                      </p>

                      {message.attachments?.length > 0 && (
                        <div className="mt-4 space-y-2 border-t border-gray-100 pt-3">
                          {message.attachments.map((file) => (
                            <a
                              key={file._id || file.fileUrl}
                              href={file.fileUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex min-w-0 items-center gap-2 text-sm font-medium text-blue-600 hover:underline"
                            >
                              <Paperclip size={15} className="shrink-0" />
                              <span className="break-all">
                                {file.fileName}
                              </span>
                            </a>
                          ))}
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>

              {/* REPLY FORM */}
              <form
                onSubmit={handleSendMessage}
                className="space-y-4 border-t border-gray-100 p-4 sm:p-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h3 className="text-sm font-semibold text-gray-900">
                    Write a Reply
                  </h3>

                  {canAddInternalNote && (
                    <select
                      value={isInternal ? "internal" : "public"}
                      onChange={(e) =>
                        setIsInternal(e.target.value === "internal")
                      }
                      className="max-w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs font-medium text-gray-700 outline-none focus:border-blue-400"
                    >
                      <option value="public">Public Reply</option>
                      <option value="internal">Internal Note</option>
                    </select>
                  )}
                </div>

                {isInternal && canAddInternalNote && (
                  <div className="flex items-start gap-2 rounded-lg bg-amber-50 p-3 text-xs text-amber-800">
                    <ShieldCheck size={16} className="mt-0.5 shrink-0" />
                    <span>
                      Internal notes are intended for staff and are not
                      public replies.
                    </span>
                  </div>
                )}

                <textarea
                  value={messageText}
                  onChange={(e) => setMessageText(e.target.value)}
                  placeholder="Type your message here..."
                  rows={4}
                  className="w-full min-w-0 resize-y rounded-xl border border-gray-200 bg-gray-50 p-3 text-sm outline-none transition placeholder:text-gray-400 focus:border-blue-400 focus:bg-white focus:ring-4 focus:ring-blue-50 sm:p-4"
                />

                <div className="flex min-w-0 flex-col justify-between gap-4 sm:flex-row sm:items-start">
                  <div className="min-w-0">
                    <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-600 transition hover:bg-gray-50">
                      <Paperclip size={16} />
                      Attach Files
                      <input
                        type="file"
                        multiple
                        accept=".jpg,.jpeg,.png,.pdf"
                        className="hidden"
                        onChange={(e) => {
                          const files = Array.from(e.target.files);

                          if (files.length > 5) {
                            alert("You can upload a maximum of 5 files.");
                          }

                          setSelectedFiles(files.slice(0, 5));
                        }}
                      />
                    </label>

                    {selectedFiles.length > 0 && (
                      <div className="mt-2 space-y-1">
                        {selectedFiles.map((file, index) => (
                          <p
                            key={`${file.name}-${index}`}
                            className="flex items-start gap-1 break-all text-xs text-gray-500"
                          >
                            <FileText
                              size={12}
                              className="mt-0.5 shrink-0"
                            />
                            {file.name}
                          </p>
                        ))}
                      </div>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={sendingMessage || !messageText.trim()}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
                  >
                    <Send size={16} />
                    {sendingMessage ? "Sending..." : "Send Message"}
                  </button>
                </div>

                {messageError && (
                  <p className="text-sm text-red-600">{messageError}</p>
                )}
              </form>
            </section>
          </div>

          {/* RIGHT SIDEBAR */}
          <div className="grid min-w-0 grid-cols-1 gap-5 sm:gap-6 xl:col-span-1">

            {/* PRIORITY */}
            <section className="min-w-0 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:p-5">
              <h2 className="font-semibold text-gray-900">
                Ticket Controls
              </h2>
              <p className="mt-1 text-xs text-gray-500">
                Manage ticket priority.
              </p>

              <label className="mt-5 block text-xs font-semibold uppercase tracking-wider text-gray-400">
                Priority
              </label>

              <select
                value={selectedPriority}
                onChange={(e) => setSelectedPriority(e.target.value)}
                className="mt-2 w-full rounded-xl border border-gray-200 bg-white px-3 py-3 text-sm outline-none focus:border-blue-400 focus:ring-4 focus:ring-blue-50"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>

              <button
                onClick={handlePriorityUpdate}
                disabled={updating || selectedPriority === ticket.priority}
                className="mt-3 w-full rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {updating ? "Saving..." : "Save Priority"}
              </button>
            </section>

            {/* ASSIGNMENT */}
            {isAdmin && (
              <section className="min-w-0 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:p-5">
                <div className="flex items-center gap-3">
                  <div className="shrink-0 rounded-xl bg-violet-50 p-2.5 text-violet-600">
                    <UserRound size={19} />
                  </div>
                  <div className="min-w-0">
                    <h2 className="font-semibold text-gray-900">
                      Agent Assignment
                    </h2>
                    <p className="text-xs text-gray-500">
                      Assign this ticket to an agent
                    </p>
                  </div>
                </div>

                <label className="mt-5 block text-xs font-semibold uppercase tracking-wider text-gray-400">
                  Select Agent
                </label>

                <select
                  value={selectedAgent}
                  onChange={(e) => setSelectedAgent(e.target.value)}
                  disabled={loadingAgents || assigning}
                  className="mt-2 w-full min-w-0 rounded-xl border border-gray-200 bg-white px-3 py-3 text-sm outline-none focus:border-blue-400"
                >
                  <option value="">
                    {loadingAgents ? "Loading agents..." : "Select an agent"}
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
                  className="mt-3 w-full rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {assigning ? "Assigning..." : "Assign Agent"}
                </button>

                {agents.length === 0 && !loadingAgents && (
                  <p className="mt-3 text-xs text-amber-700">
                    No active agents found. Add or activate an agent in User
                    Management.
                  </p>
                )}

                {assignmentMessage && (
                  <p className="mt-3 break-words text-xs text-emerald-600">
                    {assignmentMessage}
                  </p>
                )}

                {assignmentError && (
                  <p className="mt-3 break-words text-xs text-red-600">
                    {assignmentError}
                  </p>
                )}
              </section>
            )}

            {/* ACTIVITY TIMELINE */}
            <section className="min-w-0 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:p-5">
              <div className="mb-5 flex items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-2">
                  <Activity
                    size={19}
                    className="shrink-0 text-blue-600"
                  />
                  <h2 className="font-semibold text-gray-900">
                    Activity Timeline
                  </h2>
                </div>

                <button
                  onClick={fetchActivities}
                  disabled={loadingActivities}
                  className="shrink-0 rounded-lg p-2 text-gray-400 transition hover:bg-gray-50 hover:text-blue-600"
                  title="Refresh activities"
                >
                  <RefreshCw
                    size={15}
                    className={loadingActivities ? "animate-spin" : ""}
                  />
                </button>
              </div>

              {loadingActivities ? (
                <p className="text-center text-sm text-gray-500">
                  Loading activities...
                </p>
              ) : activityError ? (
                <p className="text-center text-sm text-red-500">
                  {activityError}
                </p>
              ) : activities.length === 0 ? (
                <p className="text-center text-sm text-gray-500">
                  No activities found.
                </p>
              ) : (
                <div className="space-y-5">
                  {activities.map((activity) => (
                    <div
                      key={activity._id}
                      className="relative min-w-0 border-l-2 border-blue-100 pl-4 last:border-transparent"
                    >
                      <div className="absolute -left-[7px] top-0 h-3 w-3 rounded-full border-2 border-white bg-blue-500" />

                      <p className="break-words text-sm font-semibold capitalize text-gray-800">
                        {activity.action?.replace(/_/g, " ")}
                      </p>

                      <p className="mt-1 break-words text-xs text-gray-500">
                        {activity.actorId?.name ||
                          activity.actorId?.email ||
                          "System"}
                        {activity.actorId?.role && (
                          <span className="ml-1 capitalize text-gray-400">
                            ({activity.actorId.role})
                          </span>
                        )}
                      </p>

                      <p className="mt-1 break-words text-xs text-gray-400">
                        {formatDate(activity.createdAt)}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}

export default TicketDetails;
