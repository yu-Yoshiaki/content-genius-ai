import { useAuth } from "@/_core/hooks/useAuth";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";
import { FileText, Share2, Calendar, Sparkles, ArrowRight, TrendingUp } from "lucide-react";
import { useLocation } from "wouter";
import { Skeleton } from "@/components/ui/skeleton";

export default function Dashboard() {
  const { user } = useAuth();
  const [, navigate] = useLocation();
  const { data: stats, isLoading } = trpc.dashboard.stats.useQuery();

  const quickActions = [
    {
      title: "新しい記事を生成",
      description: "AIでブログ記事を作成",
      icon: Sparkles,
      href: "/generate",
      color: "bg-blue-500/10 text-blue-500",
    },
    {
      title: "SNS投稿を作成",
      description: "記事からSNS投稿を生成",
      icon: Share2,
      href: "/social",
      color: "bg-green-500/10 text-green-500",
    },
    {
      title: "投稿カレンダー",
      description: "スケジュールを管理",
      icon: Calendar,
      href: "/calendar",
      color: "bg-purple-500/10 text-purple-500",
    },
    {
      title: "コンテンツ履歴",
      description: "過去のコンテンツを確認",
      icon: FileText,
      href: "/history",
      color: "bg-orange-500/10 text-orange-500",
    },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Welcome Section */}
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            おかえりなさい、{user?.name || "ユーザー"}さん
          </h1>
          <p className="text-muted-foreground mt-1">
            今日もコンテンツを作成しましょう
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">生成した記事</CardTitle>
              <FileText className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <Skeleton className="h-8 w-20" />
              ) : (
                <>
                  <div className="text-2xl font-bold">{stats?.totalArticles || 0}</div>
                  <p className="text-xs text-muted-foreground">
                    今月: {stats?.articlesGenerated || 0}件
                  </p>
                </>
              )}
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">SNS投稿</CardTitle>
              <Share2 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <Skeleton className="h-8 w-20" />
              ) : (
                <>
                  <div className="text-2xl font-bold">{stats?.totalPosts || 0}</div>
                  <p className="text-xs text-muted-foreground">
                    今月: {stats?.socialPostsGenerated || 0}件
                  </p>
                </>
              )}
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">予約投稿</CardTitle>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <Skeleton className="h-8 w-20" />
              ) : (
                <>
                  <div className="text-2xl font-bold">{stats?.scheduledPosts || 0}</div>
                  <p className="text-xs text-muted-foreground">
                    スケジュール済み
                  </p>
                </>
              )}
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">プラン</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <Skeleton className="h-8 w-20" />
              ) : (
                <>
                  <div className="text-2xl font-bold capitalize">
                    {stats?.subscriptionStatus || "Free"}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    現在のプラン
                  </p>
                </>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <div>
          <h2 className="text-xl font-semibold mb-4">クイックアクション</h2>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {quickActions.map((action, index) => (
              <Card
                key={index}
                className="cursor-pointer hover:shadow-md transition-shadow"
                onClick={() => navigate(action.href)}
              >
                <CardHeader>
                  <div className={`w-10 h-10 rounded-lg ${action.color} flex items-center justify-center mb-2`}>
                    <action.icon className="h-5 w-5" />
                  </div>
                  <CardTitle className="text-base">{action.title}</CardTitle>
                  <CardDescription>{action.description}</CardDescription>
                </CardHeader>
              </Card>
            ))}
          </div>
        </div>

        {/* Recent Activity */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold">最近の記事</h2>
            <Button variant="ghost" size="sm" onClick={() => navigate("/history")}>
              すべて見る
              <ArrowRight className="ml-1 h-4 w-4" />
            </Button>
          </div>
          <RecentArticles />
        </div>
      </div>
    </DashboardLayout>
  );
}

function RecentArticles() {
  const { data: articles, isLoading } = trpc.articles.list.useQuery({ limit: 5, offset: 0 });
  const [, navigate] = useLocation();

  if (isLoading) {
    return (
      <div className="space-y-3">
        {[1, 2, 3].map((i) => (
          <Card key={i}>
            <CardContent className="p-4">
              <Skeleton className="h-5 w-3/4 mb-2" />
              <Skeleton className="h-4 w-1/2" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (!articles || articles.length === 0) {
    return (
      <Card>
        <CardContent className="p-8 text-center">
          <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="font-semibold mb-2">まだ記事がありません</h3>
          <p className="text-muted-foreground mb-4">
            AIを使って最初の記事を生成しましょう
          </p>
          <Button onClick={() => navigate("/generate")}>
            <Sparkles className="mr-2 h-4 w-4" />
            記事を生成
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-3">
      {articles.map((article) => (
        <Card
          key={article.id}
          className="cursor-pointer hover:shadow-md transition-shadow"
          onClick={() => navigate(`/article/${article.id}`)}
        >
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <h3 className="font-medium">{article.title}</h3>
              <p className="text-sm text-muted-foreground">
                {new Date(article.createdAt).toLocaleDateString("ja-JP")} • {article.wordCount || 0}文字
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className={`px-2 py-1 rounded-full text-xs ${
                article.status === "published" 
                  ? "bg-green-500/10 text-green-500" 
                  : article.status === "draft"
                  ? "bg-yellow-500/10 text-yellow-500"
                  : "bg-gray-500/10 text-gray-500"
              }`}>
                {article.status === "published" ? "公開済み" : article.status === "draft" ? "下書き" : "アーカイブ"}
              </span>
              <ArrowRight className="h-4 w-4 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
