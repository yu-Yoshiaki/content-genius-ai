import { invokeLLM } from "../_core/llm";

export interface GeneratedArticle {
  title: string;
  content: string;
  summary: string;
  seoScore: number;
  wordCount: number;
}

/**
 * Generate an SEO-optimized blog article using AI
 */
export async function generateArticle(
  keywords: string[],
  tone: string = "professional",
  length: string = "medium"
): Promise<GeneratedArticle> {
  const lengthGuide = {
    short: "約800-1200文字",
    medium: "約1500-2500文字",
    long: "約3000-4000文字",
  };

  const targetLength = lengthGuide[length as keyof typeof lengthGuide] || lengthGuide.medium;

  const systemPrompt = `あなたはSEOに精通したプロのコンテンツライターです。
以下の要件に従って、高品質なブログ記事を生成してください：

1. SEO最適化：
   - キーワードを自然に文章に組み込む
   - 適切な見出し構造（H2, H3）を使用
   - メタディスクリプションに適した要約を作成

2. 文章スタイル：
   - トーン: ${tone}
   - 読みやすく、段落を適切に分ける
   - 具体的な例や数字を含める

3. 構成：
   - 魅力的な導入部
   - 論理的な本文構成
   - 行動を促す結論

4. 長さ: ${targetLength}

出力は必ず以下のJSON形式で返してください：
{
  "title": "記事タイトル",
  "content": "記事本文（Markdown形式）",
  "summary": "150文字以内の要約",
  "seoScore": 1-100の数値
}`;

  const userPrompt = `以下のキーワードを使用して、SEO最適化されたブログ記事を生成してください：

キーワード: ${keywords.join(", ")}

記事を生成し、JSON形式で出力してください。`;

  const response = await invokeLLM({
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt },
    ],
    response_format: {
      type: "json_schema",
      json_schema: {
        name: "article_output",
        strict: true,
        schema: {
          type: "object",
          properties: {
            title: { type: "string", description: "記事のタイトル" },
            content: { type: "string", description: "記事の本文（Markdown形式）" },
            summary: { type: "string", description: "150文字以内の要約" },
            seoScore: { type: "integer", description: "SEOスコア（1-100）" },
          },
          required: ["title", "content", "summary", "seoScore"],
          additionalProperties: false,
        },
      },
    },
  });

  const content = response.choices[0]?.message?.content;
  if (!content || typeof content !== "string") {
    throw new Error("Failed to generate article: Empty response");
  }

  const parsed = JSON.parse(content) as {
    title: string;
    content: string;
    summary: string;
    seoScore: number;
  };

  return {
    ...parsed,
    wordCount: parsed.content.length,
  };
}

export interface SocialPost {
  platform: "twitter" | "facebook" | "linkedin" | "instagram";
  content: string;
  hashtags: string[];
}

/**
 * Generate social media posts from an article
 */
export async function repurposeToSocial(
  articleTitle: string,
  articleContent: string,
  platforms: string[]
): Promise<SocialPost[]> {
  const platformGuides: Record<string, string> = {
    twitter: "280文字以内、ハッシュタグ2-3個、簡潔で興味を引く内容",
    facebook: "400文字程度、ストーリー性のある内容、絵文字を適度に使用",
    linkedin: "600文字程度、プロフェッショナルなトーン、業界知見を含める",
    instagram: "300文字程度、ビジュアル重視の説明、ハッシュタグ5-10個",
  };

  const platformInstructions = platforms
    .map((p) => `- ${p}: ${platformGuides[p] || "適切な長さで"}`)
    .join("\n");

  const systemPrompt = `あなたはソーシャルメディアマーケティングの専門家です。
ブログ記事を各SNSプラットフォームに最適化された投稿に変換してください。

各プラットフォームの特性：
${platformInstructions}

出力は必ず以下のJSON形式で返してください：
{
  "posts": [
    {
      "platform": "プラットフォーム名",
      "content": "投稿内容",
      "hashtags": ["ハッシュタグ1", "ハッシュタグ2"]
    }
  ]
}`;

  const userPrompt = `以下のブログ記事を、${platforms.join(", ")}向けのSNS投稿に変換してください：

タイトル: ${articleTitle}

本文:
${articleContent.slice(0, 2000)}${articleContent.length > 2000 ? "..." : ""}

各プラットフォーム向けの投稿をJSON形式で出力してください。`;

  const response = await invokeLLM({
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt },
    ],
    response_format: {
      type: "json_schema",
      json_schema: {
        name: "social_posts_output",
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
                  hashtags: { type: "array", items: { type: "string" } },
                },
                required: ["platform", "content", "hashtags"],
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

  const content = response.choices[0]?.message?.content;
  if (!content || typeof content !== "string") {
    throw new Error("Failed to generate social posts: Empty response");
  }

  const parsed = JSON.parse(content) as { posts: SocialPost[] };
  return parsed.posts;
}
