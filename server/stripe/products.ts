/**
 * Stripe Products and Pricing Configuration
 * 
 * This file centralizes all product and pricing definitions for the ContentGenius AI subscription plans.
 */

export const SUBSCRIPTION_PLANS = {
  starter: {
    name: "Starter",
    description: "個人ブロガー・副業の方に最適なプラン",
    priceMonthly: 2980, // JPY
    priceYearly: 29800, // JPY (2ヶ月分お得)
    features: [
      "月30記事まで生成",
      "月100 SNS投稿まで",
      "全エディタ機能",
      "投稿カレンダー",
      "メールサポート",
    ],
    limits: {
      articlesPerMonth: 30,
      socialPostsPerMonth: 100,
    },
  },
  pro: {
    name: "Pro",
    description: "本格的にビジネス活用したい方に",
    priceMonthly: 9800, // JPY
    priceYearly: 98000, // JPY (2ヶ月分お得)
    features: [
      "無制限の記事生成",
      "無制限のSNS投稿",
      "全機能利用可能",
      "優先サポート",
      "APIアクセス",
    ],
    limits: {
      articlesPerMonth: -1, // unlimited
      socialPostsPerMonth: -1, // unlimited
    },
  },
  enterprise: {
    name: "Enterprise",
    description: "チームや企業向けのカスタムプラン",
    priceMonthly: 29800, // JPY
    priceYearly: 298000, // JPY
    features: [
      "無制限の記事生成",
      "無制限のSNS投稿",
      "チームメンバー管理",
      "専任サポート",
      "カスタムAPI連携",
      "SLA保証",
    ],
    limits: {
      articlesPerMonth: -1,
      socialPostsPerMonth: -1,
    },
  },
} as const;

export const FREE_PLAN_LIMITS = {
  articlesPerMonth: 5,
  socialPostsPerMonth: 20,
};

export type PlanType = keyof typeof SUBSCRIPTION_PLANS | "free";

export function getPlanLimits(plan: PlanType) {
  if (plan === "free") {
    return FREE_PLAN_LIMITS;
  }
  return SUBSCRIPTION_PLANS[plan].limits;
}

export function getPlanName(plan: PlanType): string {
  if (plan === "free") {
    return "Free";
  }
  return SUBSCRIPTION_PLANS[plan].name;
}
