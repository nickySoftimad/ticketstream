import { mongoose } from "./mongo";

const { Schema, model, models } = mongoose;

/* ─────────────────────────────────────────────
   TICKET
───────────────────────────────────────────── */
const MessageSchema = new Schema(
  {
    sender: { type: String, enum: ["customer", "support", "system"], required: true },
    senderName: { type: String, default: "Support" },
    text: { type: String, required: true },
    isInternal: { type: Boolean, default: false },
  },
  { timestamps: true }
);

const TicketSchema = new Schema(
  {
    ticketId: { type: String, required: true, unique: true }, // e.g. TKT-001
    subject: { type: String, required: true },
    customer: { type: String, required: true },
    customerEmail: { type: String },
    priority: {
      type: String,
      enum: ["critical", "high", "medium", "low"],
      default: "medium",
    },
    status: {
      type: String,
      enum: ["open", "pending", "resolved", "closed"],
      default: "open",
    },
    tags: [{ type: String }],
    messages: [MessageSchema],
    assignedTo: { type: String },
    resolvedAt: { type: Date },
  },
  { timestamps: true }
);

/* ─────────────────────────────────────────────
   KNOWLEDGE BASE ARTICLE
───────────────────────────────────────────── */
const KnowledgeArticleSchema = new Schema(
  {
    articleId: { type: String, required: true, unique: true },
    title: { type: String, required: true },
    category: { type: String, required: true },
    excerpt: { type: String },
    content: { type: String, required: true },
    views: { type: Number, default: 0 },
    published: { type: Boolean, default: true },
  },
  { timestamps: true }
);

/* ─────────────────────────────────────────────
   AI SUGGESTION
───────────────────────────────────────────── */
const AISuggestionSchema = new Schema(
  {
    ticketId: { type: String, required: true, index: true },
    suggestions: [
      {
        title: String,
        content: String,
        confidence: Number,
        category: String,
        timeToResolve: String,
      },
    ],
    feedback: [
      {
        suggestionIndex: Number,
        helpful: Boolean,
        usedAt: Date,
      },
    ],
    generatedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

/* ─────────────────────────────────────────────
   CHAT SESSION
───────────────────────────────────────────── */
const ChatMessageSchema = new Schema(
  {
    sender: { type: String, enum: ["customer", "support"], required: true },
    text: { type: String, required: true },
  },
  { timestamps: true }
);

const ChatSessionSchema = new Schema(
  {
    sessionId: { type: String, required: true, unique: true },
    customerName: { type: String, required: true },
    customerEmail: { type: String },
    status: {
      type: String,
      enum: ["active", "waiting", "closed"],
      default: "waiting",
    },
    messages: [ChatMessageSchema],
    closedAt: { type: Date },
  },
  { timestamps: true }
);

/* ─────────────────────────────────────────────
   CUSTOMER ACCOUNT (optional auth)
───────────────────────────────────────────── */
const CustomerAccountSchema = new Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    name: { type: String, required: true },
    emailVerified: { type: Boolean, default: false },
    lastLoginAt: { type: Date },
  },
  { timestamps: true }
);

/* ─────────────────────────────────────────────
   AGENT ACCOUNT (support team login)
───────────────────────────────────────────── */
const AgentAccountSchema = new Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    name: { type: String, required: true },
    role: { type: String, enum: ["agent", "admin"], default: "agent" },
    lastLoginAt: { type: Date },
  },
  { timestamps: true }
);

/* ─────────────────────────────────────────────
   PUSH SUBSCRIPTION (Web Push API)
───────────────────────────────────────────── */
const PushSubscriptionSchema = new Schema(
  {
    endpoint: { type: String, required: true, unique: true },
    keys: {
      p256dh: { type: String, required: true },
      auth: { type: String, required: true },
    },
    role: { type: String, enum: ["agent", "customer"], default: "agent" },
  },
  { timestamps: true }
);

/* ─────────────────────────────────────────────
   EXPORTS — guard against model recompilation
───────────────────────────────────────────── */
export const Ticket =
  (models["Ticket"] as mongoose.Model<any>) || model("Ticket", TicketSchema);

export const KnowledgeArticle =
  (models["KnowledgeArticle"] as mongoose.Model<any>) ||
  model("KnowledgeArticle", KnowledgeArticleSchema);

export const AISuggestion =
  (models["AISuggestion"] as mongoose.Model<any>) ||
  model("AISuggestion", AISuggestionSchema);

export const ChatSession =
  (models["ChatSession"] as mongoose.Model<any>) ||
  model("ChatSession", ChatSessionSchema);

export const CustomerAccount =
  (models["CustomerAccount"] as mongoose.Model<any>) ||
  model("CustomerAccount", CustomerAccountSchema);

export const PushSubscription =
  (models["PushSubscription"] as mongoose.Model<any>) ||
  model("PushSubscription", PushSubscriptionSchema);

export const AgentAccount =
  (models["AgentAccount"] as mongoose.Model<any>) ||
  model("AgentAccount", AgentAccountSchema);
