import mongoose from "mongoose";

const emailEventSchema = new mongoose.Schema(
  {
    providerMessageId: {
      type: String,
      default: null,
    },

    messageId: {
      type: String,
      default: null,
    },

    ticketId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Ticket",
      default: null,
    },

    direction: {
      type: String,
      enum: ["inbound", "outbound"],
      required: true,
    },

    status: {
      type: String,
      enum: [
        "pending",
        "processing",
        "processed",
        "sent",
        "delivered",
        "failed",
        "ignored",
      ],
      default: "pending",
    },

    error: {
      type: String,
      default: null,
    },

    processedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Prevent duplicate provider webhook events
emailEventSchema.index(
  { providerMessageId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      providerMessageId: { $type: "string" },
    },
  }
);

emailEventSchema.index({ ticketId: 1, createdAt: -1 });

emailEventSchema.index({ status: 1 });

const EmailEvent = mongoose.model(
  "EmailEvent",
  emailEventSchema
);

export default EmailEvent;