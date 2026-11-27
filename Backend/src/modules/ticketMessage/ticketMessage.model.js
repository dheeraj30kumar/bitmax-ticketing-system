import mongoose from "mongoose";

const attachmentSchema = new mongoose.Schema(
  {
    fileName: {
      type: String,
      required: true,
    },

    fileUrl: {
      type: String,
      required: true,
    },

    mimeType: {
      type: String,
      required: true,
    },

    fileSize: {
      type: Number,
      required: true,
    },
  },
  { _id: true }
);

const ticketMessageSchema = new mongoose.Schema(
  {
    ticketId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Ticket",
      required: true,
    },

    senderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    senderEmail: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },

    senderRole: {
      type: String,
      enum: ["customer", "agent", "admin", "system"],
      required: true,
    },

    type: {
      type: String,
      enum: ["public", "internal"],
      default: "public",
    },

    body: {
      type: String,
      required: true,
      trim: true,
      maxlength: 20000,
    },

    attachments: {
      type: [attachmentSchema],
      default: [],
    },

    source: {
      type: String,
      enum: ["web", "email"],
      default: "web",
    },

    emailMessageId: {
      type: String,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Conversation retrieval
ticketMessageSchema.index({ ticketId: 1, createdAt: 1 });

// Prevent duplicate inbound email messages
ticketMessageSchema.index(
  { emailMessageId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      emailMessageId: { $type: "string" },
    },
  }
);

const TicketMessage = mongoose.model(
  "TicketMessage",
  ticketMessageSchema
);

export default TicketMessage;