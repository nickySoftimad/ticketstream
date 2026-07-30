import { describe, expect, it, vi, beforeEach } from "vitest";

// ── Mock Mongoose connection ────────────────────────────────────────────────
vi.mock("./mongo", () => ({
  connectMongo: vi.fn().mockResolvedValue(undefined),
  mongoose: {},
}));

// ── Mock Models (no top-level vars inside factory) ──────────────────────────
vi.mock("./models", () => {
  const makeChain = (val: unknown) => {
    const c: Record<string, unknown> = {};
    c.select = vi.fn().mockReturnValue(c);
    c.sort = vi.fn().mockReturnValue(c);
    c.limit = vi.fn().mockReturnValue(c);
    c.lean = vi.fn().mockResolvedValue(val);
    c.exec = vi.fn().mockResolvedValue(val);
    (c as any).then = (resolve: (v: unknown) => unknown) =>
      Promise.resolve(val).then(resolve);
    return c;
  };

  const ticket = {
    ticketId: "TKT-001",
    customer: "Alice",
    customerEmail: "alice@test.com",
    subject: "Cannot login",
    category: "Authentification",
    priority: "high",
    status: "open",
    description: "I cannot login.",
    messages: [],
    createdAt: new Date("2026-01-01"),
    updatedAt: new Date("2026-01-01"),
    save: vi.fn().mockResolvedValue(undefined),
  };

  const article = {
    articleId: "ART-001",
    title: "Getting Started",
    excerpt: "Everything you need.",
    content: "Full content here.",
    category: "Général",
    published: true,
    views: 100,
    tags: [],
    createdAt: new Date("2026-01-01"),
    updatedAt: new Date("2026-01-01"),
  };

  const chat = {
    sessionId: "CHAT-001",
    customerName: "Bob",
    customerEmail: "bob@test.com",
    status: "active",
    messages: [],
    createdAt: new Date("2026-01-01"),
    updatedAt: new Date("2026-01-01"),
    save: vi.fn().mockResolvedValue(undefined),
  };

  return {
    Ticket: {
      find: vi.fn(() => makeChain([ticket])),
      findOne: vi.fn(() => makeChain(ticket)),
      create: vi.fn().mockResolvedValue(ticket),
    },
    KnowledgeArticle: {
      find: vi.fn(() => makeChain([article])),
      findOne: vi.fn(() => makeChain(article)),
      findOneAndUpdate: vi.fn(() => makeChain(article)),
    },
    ChatSession: {
      findOne: vi.fn(() => makeChain(chat)),
      create: vi.fn().mockResolvedValue(chat),
    },
    AISuggestion: {
      findOne: vi.fn(() => makeChain(null)),
    },
  };
});

// ── Import after mocks ──────────────────────────────────────────────────────
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

function makeCtx(): TrpcContext {
  return {
    user: null,
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: { clearCookie: vi.fn() } as unknown as TrpcContext["res"],
  };
}

// ── Test suites ─────────────────────────────────────────────────────────────
describe("portal router", () => {
  beforeEach(() => vi.clearAllMocks());

  describe("listArticles", () => {
    it("returns an array of published articles", async () => {
      const caller = appRouter.createCaller(makeCtx());
      const result = await caller.portal.listArticles({});
      expect(Array.isArray(result)).toBe(true);
    });

    it("accepts search and category filters", async () => {
      const caller = appRouter.createCaller(makeCtx());
      const result = await caller.portal.listArticles({
        search: "password",
        category: "Authentification",
      });
      expect(Array.isArray(result)).toBe(true);
    });
  });

  describe("getArticle", () => {
    it("returns an article by id", async () => {
      const caller = appRouter.createCaller(makeCtx());
      const result = await caller.portal.getArticle({ articleId: "ART-001" });
      expect(result).toBeDefined();
    });
  });

  describe("getMyTickets", () => {
    it("returns tickets for a given email", async () => {
      const caller = appRouter.createCaller(makeCtx());
      const result = await caller.portal.getMyTickets({ email: "alice@test.com" });
      expect(Array.isArray(result)).toBe(true);
    });
  });

  describe("getTicketById", () => {
    it("returns a ticket matching id and email", async () => {
      const caller = appRouter.createCaller(makeCtx());
      const result = await caller.portal.getTicketById({
        ticketId: "TKT-001",
        email: "alice@test.com",
      });
      expect(result).toBeDefined();
    });
  });

  describe("startChat", () => {
    it("creates a new chat session and returns sessionId", async () => {
      const caller = appRouter.createCaller(makeCtx());
      const result = await caller.portal.startChat({
        customerName: "Bob",
        customerEmail: "bob@test.com",
        initialMessage: "Hello, I need help",
      });
      expect(result).toHaveProperty("sessionId");
    });
  });

  describe("getChatSession", () => {
    it("returns chat session for given id and email", async () => {
      const caller = appRouter.createCaller(makeCtx());
      const result = await caller.portal.getChatSession({
        sessionId: "CHAT-001",
        email: "bob@test.com",
      });
      expect(result).toBeDefined();
    });
  });
});
