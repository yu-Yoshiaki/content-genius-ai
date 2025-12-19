import { describe, expect, it, vi, beforeEach } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

// Mock the LLM module
vi.mock("./_core/llm", () => ({
  invokeLLM: vi.fn().mockResolvedValue({
    choices: [
      {
        message: {
          content: JSON.stringify({
            title: "Test Article Title",
            content: "# Test Article\n\nThis is test content for the article.",
            summary: "This is a test summary.",
            seoScore: 85,
          }),
        },
      },
    ],
  }),
}));

// Mock the database module
vi.mock("./db", () => ({
  createArticle: vi.fn().mockResolvedValue({
    id: 1,
    userId: 1,
    title: "Test Article Title",
    content: "# Test Article\n\nThis is test content for the article.",
    summary: "This is a test summary.",
    seoScore: 85,
    wordCount: 10,
    status: "draft",
    createdAt: new Date(),
    updatedAt: new Date(),
  }),
  getArticleById: vi.fn().mockResolvedValue({
    id: 1,
    userId: 1,
    title: "Test Article Title",
    content: "# Test Article\n\nThis is test content for the article.",
    summary: "This is a test summary.",
    seoScore: 85,
    wordCount: 10,
    status: "draft",
    createdAt: new Date(),
    updatedAt: new Date(),
  }),
  getArticlesByUserId: vi.fn().mockResolvedValue([
    {
      id: 1,
      userId: 1,
      title: "Test Article Title",
      content: "# Test Article\n\nThis is test content.",
      summary: "Test summary",
      seoScore: 85,
      wordCount: 10,
      status: "draft",
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ]),
  searchArticles: vi.fn().mockResolvedValue([]),
  updateArticle: vi.fn().mockResolvedValue(undefined),
  deleteArticle: vi.fn().mockResolvedValue(undefined),
  incrementUserUsage: vi.fn().mockResolvedValue(undefined),
  getUserStats: vi.fn().mockResolvedValue({
    articlesCount: 5,
    articlesThisMonth: 2,
    socialPostsCount: 10,
    socialPostsThisMonth: 5,
    scheduledPostsCount: 3,
  }),
  getActivePlans: vi.fn().mockResolvedValue([]),
}));

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createAuthContext(): TrpcContext {
  const user: AuthenticatedUser = {
    id: 1,
    openId: "test-user",
    email: "test@example.com",
    name: "Test User",
    loginMethod: "manus",
    role: "user",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
    stripeCustomerId: null,
    subscriptionId: null,
    subscriptionStatus: "free",
    subscriptionEndDate: null,
    articlesThisMonth: 0,
    socialPostsThisMonth: 0,
    usageResetDate: new Date(),
  };

  return {
    user,
    req: {
      protocol: "https",
      headers: { origin: "http://localhost:3000" },
    } as TrpcContext["req"],
    res: {
      clearCookie: vi.fn(),
    } as unknown as TrpcContext["res"],
  };
}

describe("articles router", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should generate an article with keywords", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.articles.generate({
      keywords: ["AI", "technology"],
      tone: "professional",
      length: "medium",
    });

    expect(result).toBeDefined();
    expect(result.title).toBe("Test Article Title");
    expect(result.status).toBe("draft");
  });

  it("should list user articles", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.articles.list();

    expect(result).toBeDefined();
    expect(Array.isArray(result)).toBe(true);
    expect(result.length).toBeGreaterThan(0);
  });

  it("should get article by id", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.articles.get({ id: 1 });

    expect(result).toBeDefined();
    expect(result.id).toBe(1);
    expect(result.title).toBe("Test Article Title");
  });

  it("should get dashboard stats", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.dashboard.stats();

    expect(result).toBeDefined();
    expect(result.articlesCount).toBe(5);
    expect(result.socialPostsCount).toBe(10);
  });
});

describe("subscription router", () => {
  it("should get current subscription status", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.subscription.current();

    expect(result).toBeDefined();
    expect(result.status).toBe("free");
  });
});
