
import mongoose from "mongoose";

const ticketActivitySchema = new mongoose.Schema(
  {
    ticketId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Ticket",
      required: true,
    },

    actorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    actorEmail: {
      type: String,
      lowercase: true,
      trim: true,
      default: null,
    },

    actorRole: {
      type: String,
      enum: ["customer", "agent", "admin", "system"],
      default: null,
    },

    action: {
      type: String,
      required: true,
      enum: [
        "ticket_created",
        "ticket_updated",
        "ticket_assigned",
        "status_changed",
        "message_sent",
        "internal_note_added",
        "investigation_started",
        "ticket_resolved",
        "ticket_closed",
        "ticket_reopened",
      ],
      trim: true,
    },

    description: {
      type: String,
      trim: true,
      default: "",
    },

    oldValue: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },

    newValue: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },

    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },

    source: {
      type: String,
      enum: ["web", "email", "system"],
      default: "web",
    },
  },
  {
    timestamps: true,
  }
);

ticketActivitySchema.index({
  ticketId: 1,
  createdAt: -1,
});

ticketActivitySchema.index({
  actorId: 1,
  createdAt: -1,
});

const TicketActivity = mongoose.model(
  "TicketActivity",
  ticketActivitySchema
);

export default TicketActivity;
