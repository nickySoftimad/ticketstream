import { describe, expect, it, vi, beforeEach } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

// Mock MongoDB connection and models
vi.mock("./mongo", () => ({
  connectMongo: vi.fn().mockResolvedValue(undefined),
}));

vi.mock("./models", () => {
  const mockTickets = [
    {
      _id: "mock1",
      ticketId: "TKT-001",
      subject: "Test ticket",
      customer: "Test User",
      customerEmail: "test@example.com",
      priority: "high",
      status: "open",
      tags: ["test"],
      messages: [],
      createdAt: new Date("2026-01-01"),
      updatedAt: new Date("2026-01-01"),
    },
  ];

  const mockArticles = [
    {
      _id: "art1",
      articleId: "ART-001",
      title: "Guide de démarrage",
      category: "Général",
      excerpt: "Commencez ici",
      content: "Contenu complet...",
      views: 100,
      published: true,
      createdAt: new Date("2026-01-01"),
      updatedAt: new Date("2026-01-01"),
    },
  ];

  const createMockModel = (data: any[]) => ({
    find: vi.fn().mockReturnValue({
      sort: vi.fn().mockReturnValue({
        select: vi.fn().mockReturnValue({ lean: vi.fn().mockResolvedValue(data) }),
        lean: vi.fn().mockResolvedValue(data),
      }),
      lean: vi.fn().mockResolvedValue(data),
    }),
    findOne: vi.fn().mockReturnValue({
      lean: vi.fn().mockResolvedValue(data[0] ?? null),
      sort: vi.fn().mockReturnValue({ lean: vi.fn().mockResolvedValue(null) }),
    }),
    findOneAndUpdate: vi.fn().mockResolvedValue(data[0] ?? null),
    countDocuments: vi.fn().mockResolvedValue(data.length),
    insertMany: vi.fn().mockResolvedValue(data),
    aggregate: vi.fn().mockResolvedValue([
      { open: 1, pending: 0, resolved: 0, critical: 0, total: 1 },
    ]),
  });

  return {
    Ticket: createMockModel(mockTickets),
    KnowledgeArticle: createMockModel(mockArticles),
    AISuggestion: createMockModel([]),
    ChatSession: createMockModel([]),
  };
});

vi.mock("./_core/llm", () => ({
  invokeLLM: vi.fn().mockResolvedValue({
    choices: [
      {
        message: {
          content: JSON.stringify({
            suggestions: [
              {
                title: "Réponse rapide",
                content: "Bonjour, nous traitons votre demande.",
                confidence: 85,
                category: "Général",
                timeToResolve: "30 min",
              },
            ],
          }),
        },
      },
    ],
  }),
}));

function createPublicContext(): TrpcContext {
  return {
    user: null,
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: {
      clearCookie: vi.fn(),
    } as unknown as TrpcContext["res"],
  };
}

describe("tickets router", () => {
  it("list returns an array", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.tickets.list({});
    expect(Array.isArray(result)).toBe(true);
  });

  it("metrics returns numeric counts", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.tickets.metrics();
    expect(typeof result.total).toBe("number");
    expect(typeof result.open).toBe("number");
  });
});

describe("knowledge router", () => {
  it("list returns articles array", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.knowledge.list({});
    expect(Array.isArray(result)).toBe(true);
  });

  it("list with search filter works", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.knowledge.list({ search: "guide" });
    expect(Array.isArray(result)).toBe(true);
  });
});

describe("ai router", () => {
  it("generateSuggestions returns suggestions array", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.ai.generateSuggestions({
      ticketId: "TKT-001",
      subject: "Problème de connexion",
      description: "Je ne peux pas me connecter à mon compte.",
      priority: "high",
      customerName: "Jean Dupont",
    });
    expect(Array.isArray(result.suggestions)).toBe(true);
    expect(result.suggestions.length).toBeGreaterThan(0);
    expect(result.suggestions[0]).toHaveProperty("title");
    expect(result.suggestions[0]).toHaveProperty("content");
    expect(result.suggestions[0]).toHaveProperty("confidence");
  });

  it("recordFeedback returns success", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.ai.recordFeedback({
      ticketId: "TKT-001",
      suggestionIndex: 0,
      helpful: true,
      used: true,
    });
    expect(result.success).toBe(true);
  });

  it("getSuggestions returns null when no suggestions exist", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.ai.getSuggestions({ ticketId: "TKT-999" });
    expect(result).toBeNull();
  });
});

describe("auth router", () => {
  it("me returns null for unauthenticated user", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.auth.me();
    expect(result).toBeNull();
  });
});
