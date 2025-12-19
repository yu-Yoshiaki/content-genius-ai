import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import { invokeLLM } from "./_core/llm";
import * as db from "./db";
import { TRPCError } from "@trpc/server";

export const appRouter = router({
  system: systemRouter,
  
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),

  // Dashboard stats
  dashboard: router({
    stats: protectedProcedure.query(async ({ ctx }) => {
      return db.getUserStats(ctx.user.id);
    }),
  }),

  // Article management
  articles: router({
    list: protectedProcedure
      .input(z.object({ limit: z.number().default(50), offset: z.number().default(0) }).optional())
      .query(async ({ ctx, input }) => {
        return db.getArticlesByUserId(ctx.user.id, input?.limit, input?.offset);
      }),

    get: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ ctx, input }) => {
        const article = await db.getArticleById(input.id);
        if (!article || article.userId !== ctx.user.id) {
          throw new TRPCError({ code: "NOT_FOUND", message: "Article not found" });
        }
        return article;
      }),

    search: protectedProcedure
      .input(z.object({ query: z.string() }))
      .query(async ({ ctx, input }) => {
        return db.searchArticles(ctx.user.id, input.query);
      }),

    generate: protectedProcedure
      .input(z.object({
        keywords: z.array(z.string()).min(1).max(5),
        tone: z.enum(["professional", "casual", "friendly", "authoritative"]).default("professional"),
        length: z.enum(["short", "medium", "long"]).default("medium"),
      }))
      .mutation(async ({ ctx, input }) => {
        const wordCountMap = { short: 500, medium: 1000, long: 2000 };
        const targetWords = wordCountMap[input.length];

        const systemPrompt = `You are an expert SEO content writer. Generate a high-quality, SEO-optimized blog article based on the given keywords. 
The article should:
- Be approximately ${targetWords} words
- Have a compelling title
- Include proper headings (H2, H3)
- Be written in a ${input.tone} tone
- Include a brief summary at the end
- Be engaging and informative

Respond in JSON format with the following structure:
{
  "title": "Article Title",
  "content": "Full article content with markdown formatting",
  "summary": "Brief 2-3 sentence summary",
  "seoScore": 85
}`;

        const response = await invokeLLM({
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: `Generate a blog article about: ${input.keywords.join(", ")}` },
          ],
          response_format: {
            type: "json_schema",
            json_schema: {
              name: "article_response",
              strict: true,
              schema: {
                type: "object",
                properties: {
                  title: { type: "string" },
                  content: { type: "string" },
                  summary: { type: "string" },
                  seoScore: { type: "integer" },
                },
                required: ["title", "content", "summary", "seoScore"],
                additionalProperties: false,
              },
            },
          },
        });

        const messageContent = response.choices[0].message.content;
        const result = JSON.parse(typeof messageContent === 'string' ? messageContent : '{}');
        const wordCount = result.content.split(/\s+/).length;

        const article = await db.createArticle({
          userId: ctx.user.id,
          title: result.title,
          keywords: JSON.stringify(input.keywords),
          content: result.content,
          summary: result.summary,
          seoScore: result.seoScore,
          wordCount,
          status: "draft",
        });

        await db.incrementUserUsage(ctx.user.id, "articles");
        return article;
      }),

    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        title: z.string().optional(),
        content: z.string().optional(),
        summary: z.string().optional(),
        status: z.enum(["draft", "published", "archived"]).optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const article = await db.getArticleById(input.id);
        if (!article || article.userId !== ctx.user.id) {
          throw new TRPCError({ code: "NOT_FOUND", message: "Article not found" });
        }

        const { id, ...updateData } = input;
        if (updateData.content) {
          (updateData as any).wordCount = updateData.content.split(/\s+/).length;
        }
        await db.updateArticle(id, updateData);
        return { success: true };
      }),

    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        const article = await db.getArticleById(input.id);
        if (!article || article.userId !== ctx.user.id) {
          throw new TRPCError({ code: "NOT_FOUND", message: "Article not found" });
        }
        await db.deleteArticle(input.id);
        return { success: true };
      }),
  }),

  // Social post management
  socialPosts: router({
    list: protectedProcedure
      .input(z.object({ limit: z.number().default(50), offset: z.number().default(0) }).optional())
      .query(async ({ ctx, input }) => {
        return db.getSocialPostsByUserId(ctx.user.id, input?.limit, input?.offset);
      }),

    get: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ ctx, input }) => {
        const post = await db.getSocialPostById(input.id);
        if (!post || post.userId !== ctx.user.id) {
          throw new TRPCError({ code: "NOT_FOUND", message: "Post not found" });
        }
        return post;
      }),

    getByArticle: protectedProcedure
      .input(z.object({ articleId: z.number() }))
      .query(async ({ ctx, input }) => {
        return db.getSocialPostsByArticleId(input.articleId);
      }),

    getScheduled: protectedProcedure
      .input(z.object({
        startDate: z.string().transform(s => new Date(s)),
        endDate: z.string().transform(s => new Date(s)),
      }))
      .query(async ({ ctx, input }) => {
        return db.getScheduledPosts(ctx.user.id, input.startDate, input.endDate);
      }),

    repurpose: protectedProcedure
      .input(z.object({
        articleId: z.number(),
        platforms: z.array(z.enum(["twitter", "facebook", "linkedin", "instagram"])),
      }))
      .mutation(async ({ ctx, input }) => {
        const article = await db.getArticleById(input.articleId);
        if (!article || article.userId !== ctx.user.id) {
          throw new TRPCError({ code: "NOT_FOUND", message: "Article not found" });
        }

        const systemPrompt = `You are a social media expert. Create engaging social media posts from the given blog article.
Generate posts optimized for each platform:
- Twitter/X: Max 280 characters, engaging, use hashtags
- Facebook: Longer form, conversational, can include emojis
- LinkedIn: Professional tone, industry insights
- Instagram: Visual-focused caption, many hashtags

Respond in JSON format with posts for each requested platform.`;

        const response = await invokeLLM({
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: `Create social media posts for these platforms: ${input.platforms.join(", ")}\n\nArticle Title: ${article.title}\n\nArticle Content:\n${article.content}` },
          ],
          response_format: {
            type: "json_schema",
            json_schema: {
              name: "social_posts_response",
              strict: true,
              schema: {
                type: "object",
                properties: {
                  posts: {
                    type: "array",
                    items: {
                      type: "object",
                      properties: {
                        platform: { type: "string" },
                        content: { type: "string" },
                      },
                      required: ["platform", "content"],
                      additionalProperties: false,
                    },
                  },
                },
                required: ["posts"],
                additionalProperties: false,
              },
            },
          },
        });

        const msgContent = response.choices[0].message.content;
        const result = JSON.parse(typeof msgContent === 'string' ? msgContent : '{"posts":[]}');
        const createdPosts = [];

        for (const post of result.posts) {
          if (input.platforms.includes(post.platform)) {
            const created = await db.createSocialPost({
              userId: ctx.user.id,
              articleId: input.articleId,
              platform: post.platform,
              content: post.content,
              status: "draft",
            });
            createdPosts.push(created);
            await db.incrementUserUsage(ctx.user.id, "socialPosts");
          }
        }

        return createdPosts;
      }),

    create: protectedProcedure
      .input(z.object({
        platform: z.enum(["twitter", "facebook", "linkedin", "instagram"]),
        content: z.string(),
        articleId: z.number().optional(),
        scheduledAt: z.string().transform(s => new Date(s)).optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const post = await db.createSocialPost({
          userId: ctx.user.id,
          platform: input.platform,
          content: input.content,
          articleId: input.articleId,
          scheduledAt: input.scheduledAt,
          status: input.scheduledAt ? "scheduled" : "draft",
        });
        return post;
      }),

    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        content: z.string().optional(),
        status: z.enum(["draft", "scheduled", "posted", "failed"]).optional(),
        scheduledAt: z.string().transform(s => new Date(s)).optional().nullable(),
      }))
      .mutation(async ({ ctx, input }) => {
        const post = await db.getSocialPostById(input.id);
        if (!post || post.userId !== ctx.user.id) {
          throw new TRPCError({ code: "NOT_FOUND", message: "Post not found" });
        }

        const { id, ...updateData } = input;
        await db.updateSocialPost(id, updateData as any);
        return { success: true };
      }),

    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        const post = await db.getSocialPostById(input.id);
        if (!post || post.userId !== ctx.user.id) {
          throw new TRPCError({ code: "NOT_FOUND", message: "Post not found" });
        }
        await db.deleteSocialPost(input.id);
        return { success: true };
      }),
  }),

  // Subscription management
  subscription: router({
    plans: publicProcedure.query(async () => {
      return db.getActivePlans();
    }),

    current: protectedProcedure.query(async ({ ctx }) => {
      return {
        status: ctx.user.subscriptionStatus,
        subscriptionId: ctx.user.subscriptionId,
        endDate: ctx.user.subscriptionEndDate,
      };
    }),

    createCheckout: protectedProcedure
      .input(z.object({
        priceId: z.string(),
      }))
      .mutation(async ({ ctx, input }) => {
        const { createCheckoutSession } = await import("./stripe/stripe");
        const origin = ctx.req.headers.origin || "http://localhost:3000";
        
        const session = await createCheckoutSession({
          userId: ctx.user.id,
          userEmail: ctx.user.email || "",
          userName: ctx.user.name || undefined,
          priceId: input.priceId,
          successUrl: `${origin}/settings?success=true`,
          cancelUrl: `${origin}/settings?canceled=true`,
        });

        return { url: session.url };
      }),

    createPortal: protectedProcedure.mutation(async ({ ctx }) => {
      if (!ctx.user.stripeCustomerId) {
        throw new TRPCError({ code: "BAD_REQUEST", message: "No subscription found" });
      }

      const { createCustomerPortalSession } = await import("./stripe/stripe");
      const origin = ctx.req.headers.origin || "http://localhost:3000";

      const session = await createCustomerPortalSession({
        customerId: ctx.user.stripeCustomerId,
        returnUrl: `${origin}/settings`,
      });

      return { url: session.url };
    }),
  }),
});

export type AppRouter = typeof appRouter;
