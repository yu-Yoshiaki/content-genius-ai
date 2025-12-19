import { eq, desc, and, sql, like } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, articles, socialPosts, subscriptionPlans, Article, InsertArticle, SocialPost, InsertSocialPost } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

// ============ User Operations ============

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function updateUserSubscription(userId: number, data: {
  stripeCustomerId?: string;
  subscriptionStatus?: "free" | "starter" | "pro" | "enterprise";
  subscriptionId?: string;
  subscriptionEndDate?: Date;
}) {
  const db = await getDb();
  if (!db) return;
  
  await db.update(users).set(data).where(eq(users.id, userId));
}

export async function incrementUserUsage(userId: number, type: "articles" | "socialPosts") {
  const db = await getDb();
  if (!db) return;
  
  if (type === "articles") {
    await db.update(users)
      .set({ articlesGenerated: sql`${users.articlesGenerated} + 1` })
      .where(eq(users.id, userId));
  } else {
    await db.update(users)
      .set({ socialPostsGenerated: sql`${users.socialPostsGenerated} + 1` })
      .where(eq(users.id, userId));
  }
}

// ============ Article Operations ============

export async function createArticle(data: InsertArticle): Promise<Article> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(articles).values(data);
  const insertId = result[0].insertId;
  const [article] = await db.select().from(articles).where(eq(articles.id, insertId));
  return article;
}

export async function getArticleById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  
  const [article] = await db.select().from(articles).where(eq(articles.id, id));
  return article;
}

export async function getArticlesByUserId(userId: number, limit = 50, offset = 0) {
  const db = await getDb();
  if (!db) return [];
  
  return db.select()
    .from(articles)
    .where(eq(articles.userId, userId))
    .orderBy(desc(articles.createdAt))
    .limit(limit)
    .offset(offset);
}

export async function updateArticle(id: number, data: Partial<InsertArticle>) {
  const db = await getDb();
  if (!db) return;
  
  await db.update(articles).set(data).where(eq(articles.id, id));
}

export async function deleteArticle(id: number) {
  const db = await getDb();
  if (!db) return;
  
  await db.delete(articles).where(eq(articles.id, id));
}

export async function searchArticles(userId: number, query: string) {
  const db = await getDb();
  if (!db) return [];
  
  return db.select()
    .from(articles)
    .where(and(
      eq(articles.userId, userId),
      like(articles.title, `%${query}%`)
    ))
    .orderBy(desc(articles.createdAt))
    .limit(20);
}

// ============ Social Post Operations ============

export async function createSocialPost(data: InsertSocialPost): Promise<SocialPost> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(socialPosts).values(data);
  const insertId = result[0].insertId;
  const [post] = await db.select().from(socialPosts).where(eq(socialPosts.id, insertId));
  return post;
}

export async function getSocialPostById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  
  const [post] = await db.select().from(socialPosts).where(eq(socialPosts.id, id));
  return post;
}

export async function getSocialPostsByUserId(userId: number, limit = 50, offset = 0) {
  const db = await getDb();
  if (!db) return [];
  
  return db.select()
    .from(socialPosts)
    .where(eq(socialPosts.userId, userId))
    .orderBy(desc(socialPosts.createdAt))
    .limit(limit)
    .offset(offset);
}

export async function getSocialPostsByArticleId(articleId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return db.select()
    .from(socialPosts)
    .where(eq(socialPosts.articleId, articleId))
    .orderBy(desc(socialPosts.createdAt));
}

export async function getScheduledPosts(userId: number, startDate: Date, endDate: Date) {
  const db = await getDb();
  if (!db) return [];
  
  return db.select()
    .from(socialPosts)
    .where(and(
      eq(socialPosts.userId, userId),
      eq(socialPosts.status, "scheduled"),
      sql`${socialPosts.scheduledAt} >= ${startDate}`,
      sql`${socialPosts.scheduledAt} <= ${endDate}`
    ))
    .orderBy(socialPosts.scheduledAt);
}

export async function updateSocialPost(id: number, data: Partial<InsertSocialPost>) {
  const db = await getDb();
  if (!db) return;
  
  await db.update(socialPosts).set(data).where(eq(socialPosts.id, id));
}

export async function deleteSocialPost(id: number) {
  const db = await getDb();
  if (!db) return;
  
  await db.delete(socialPosts).where(eq(socialPosts.id, id));
}

// ============ Subscription Plan Operations ============

export async function getActivePlans() {
  const db = await getDb();
  if (!db) return [];
  
  return db.select()
    .from(subscriptionPlans)
    .where(eq(subscriptionPlans.isActive, true));
}

export async function getPlanById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  
  const [plan] = await db.select().from(subscriptionPlans).where(eq(subscriptionPlans.id, id));
  return plan;
}

// ============ Dashboard Stats ============

export async function getUserStats(userId: number) {
  const db = await getDb();
  if (!db) return null;
  
  const [user] = await db.select().from(users).where(eq(users.id, userId));
  if (!user) return null;
  
  const [articleCount] = await db.select({ count: sql<number>`count(*)` })
    .from(articles)
    .where(eq(articles.userId, userId));
  
  const [postCount] = await db.select({ count: sql<number>`count(*)` })
    .from(socialPosts)
    .where(eq(socialPosts.userId, userId));
  
  const [scheduledCount] = await db.select({ count: sql<number>`count(*)` })
    .from(socialPosts)
    .where(and(
      eq(socialPosts.userId, userId),
      eq(socialPosts.status, "scheduled")
    ));
  
  return {
    articlesGenerated: user.articlesGenerated,
    socialPostsGenerated: user.socialPostsGenerated,
    totalArticles: articleCount?.count || 0,
    totalPosts: postCount?.count || 0,
    scheduledPosts: scheduledCount?.count || 0,
    subscriptionStatus: user.subscriptionStatus,
  };
}
