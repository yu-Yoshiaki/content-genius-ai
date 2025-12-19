import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getLoginUrl } from "@/const";
import { Sparkles, FileText, Share2, Calendar, BarChart3, Zap, ArrowRight, Check } from "lucide-react";
import { useLocation } from "wouter";

export default function Home() {
  const { user, loading, isAuthenticated } = useAuth();
  const [, navigate] = useLocation();

  if (isAuthenticated) {
    navigate("/dashboard");
    return null;
  }

  const features = [
    {
      icon: Sparkles,
      title: "AI記事生成",
      description: "キーワードを入力するだけで、SEOに最適化された高品質なブログ記事を自動生成します。",
    },
    {
      icon: Share2,
      title: "SNSリパーポス",
      description: "1つの記事から、X、Facebook、LinkedIn向けの投稿を自動で複数パターン生成。",
    },
    {
      icon: FileText,
      title: "WYSIWYGエディタ",
      description: "直感的なエディタでAI生成コンテンツを自由に編集・調整できます。",
    },
    {
      icon: Calendar,
      title: "投稿カレンダー",
      description: "ドラッグ&ドロップで簡単にSNS投稿のスケジュールを管理。",
    },
    {
      icon: BarChart3,
      title: "ダッシュボード",
      description: "生成コンテンツ数、予約投稿状況をリアルタイムで可視化。",
    },
    {
      icon: Zap,
      title: "高速生成",
      description: "最新のAI技術により、数秒で高品質なコンテンツを生成します。",
    },
  ];

  const plans = [
    {
      name: "Free",
      price: "¥0",
      period: "/月",
      description: "まずは試してみたい方に",
      features: ["月5記事まで生成", "月20 SNS投稿まで", "基本エディタ機能"],
      cta: "無料で始める",
      popular: false,
    },
    {
      name: "Starter",
      price: "¥2,980",
      period: "/月",
      description: "個人ブロガー・副業の方に",
      features: ["月30記事まで生成", "月100 SNS投稿まで", "全エディタ機能", "投稿カレンダー", "メールサポート"],
      cta: "Starterを始める",
      popular: true,
    },
    {
      name: "Pro",
      price: "¥9,800",
      period: "/月",
      description: "本格的にビジネス活用したい方に",
      features: ["無制限の記事生成", "無制限のSNS投稿", "全機能利用可能", "優先サポート", "APIアクセス"],
      cta: "Proを始める",
      popular: false,
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-border">
        <div className="container flex items-center justify-between h-16">
          <div className="flex items-center gap-2">
            <Sparkles className="h-6 w-6 text-primary" />
            <span className="text-xl font-bold">ContentGenius AI</span>
          </div>
          <div className="flex items-center gap-4">
            <Button variant="ghost" asChild>
              <a href="#features">機能</a>
            </Button>
            <Button variant="ghost" asChild>
              <a href="#pricing">料金</a>
            </Button>
            <Button asChild>
              <a href={getLoginUrl()}>ログイン</a>
            </Button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4">
        <div className="container max-w-5xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
            <Sparkles className="h-4 w-4" />
            AIパワードコンテンツマーケティング
          </div>
          <h1 className="text-4xl md:text-6xl font-bold tracking-tight mb-6">
            AIで、コンテンツ作成を
            <span className="text-primary block mt-2">10倍速く</span>
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-8">
            キーワードを入力するだけで、SEO最適化されたブログ記事とSNS投稿を自動生成。
            コンテンツマーケティングの時間を大幅に削減します。
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" className="text-lg px-8" asChild>
              <a href={getLoginUrl()}>
                無料で始める
                <ArrowRight className="ml-2 h-5 w-5" />
              </a>
            </Button>
            <Button size="lg" variant="outline" className="text-lg px-8" asChild>
              <a href="#features">機能を見る</a>
            </Button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 bg-muted/30">
        <div className="container">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">主な機能</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              ContentGenius AIは、コンテンツマーケティングに必要な全ての機能を提供します。
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, index) => (
              <Card key={index} className="border-border/50 bg-card/50 backdrop-blur">
                <CardHeader>
                  <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                    <feature.icon className="h-6 w-6 text-primary" />
                  </div>
                  <CardTitle className="text-xl">{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-base">{feature.description}</CardDescription>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-20">
        <div className="container">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">料金プラン</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              あなたのニーズに合わせて、最適なプランをお選びください。
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {plans.map((plan, index) => (
              <Card
                key={index}
                className={`relative ${plan.popular ? "border-primary shadow-lg scale-105" : "border-border/50"}`}
              >
                {plan.popular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 bg-primary text-primary-foreground text-sm font-medium rounded-full">
                    人気
                  </div>
                )}
                <CardHeader className="text-center pb-2">
                  <CardTitle className="text-xl">{plan.name}</CardTitle>
                  <CardDescription>{plan.description}</CardDescription>
                  <div className="mt-4">
                    <span className="text-4xl font-bold">{plan.price}</span>
                    <span className="text-muted-foreground">{plan.period}</span>
                  </div>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-3 mb-6">
                    {plan.features.map((feature, i) => (
                      <li key={i} className="flex items-center gap-2">
                        <Check className="h-4 w-4 text-primary" />
                        <span className="text-sm">{feature}</span>
                      </li>
                    ))}
                  </ul>
                  <Button
                    className="w-full"
                    variant={plan.popular ? "default" : "outline"}
                    asChild
                  >
                    <a href={getLoginUrl()}>{plan.cta}</a>
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-primary text-primary-foreground">
        <div className="container text-center">
          <h2 className="text-3xl font-bold mb-4">今すぐContentGenius AIを始めよう</h2>
          <p className="text-primary-foreground/80 max-w-2xl mx-auto mb-8">
            無料プランで全ての機能をお試しいただけます。クレジットカード不要。
          </p>
          <Button size="lg" variant="secondary" className="text-lg px-8" asChild>
            <a href={getLoginUrl()}>
              無料で始める
              <ArrowRight className="ml-2 h-5 w-5" />
            </a>
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 border-t border-border">
        <div className="container flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" />
            <span className="font-semibold">ContentGenius AI</span>
          </div>
          <p className="text-sm text-muted-foreground">
            © 2025 ContentGenius AI. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
