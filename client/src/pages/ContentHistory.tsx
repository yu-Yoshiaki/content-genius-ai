import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { trpc } from "@/lib/trpc";
import { useState } from "react";
import { Search, FileText, Share2, ArrowRight, Twitter, Facebook, Linkedin, Instagram } from "lucide-react";
import { useLocation } from "wouter";
import { Skeleton } from "@/components/ui/skeleton";

const platformIcons = {
  twitter: Twitter,
  facebook: Facebook,
  linkedin: Linkedin,
  instagram: Instagram,
};

export default function ContentHistory() {
  const [, navigate] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("articles");

  const { data: articles, isLoading: articlesLoading } = trpc.articles.list.useQuery();
  const { data: searchResults, isLoading: searchLoading } = trpc.articles.search.useQuery(
    { query: searchQuery },
    { enabled: searchQuery.length > 0 }
  );
  const { data: socialPosts, isLoading: postsLoading } = trpc.socialPosts.list.useQuery();

  const displayedArticles = searchQuery ? searchResults : articles;
  const isLoading = searchQuery ? searchLoading : articlesLoading;

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "draft":
        return <Badge variant="secondary">下書き</Badge>;
      case "published":
        return <Badge className="bg-green-500/10 text-green-500">公開済み</Badge>;
      case "archived":
        return <Badge variant="outline">アーカイブ</Badge>;
      case "scheduled":
        return <Badge className="bg-blue-500/10 text-blue-500">予約済み</Badge>;
      case "posted":
        return <Badge className="bg-green-500/10 text-green-500">投稿済み</Badge>;
      default:
        return null;
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">コンテンツ履歴</h1>
            <p className="text-muted-foreground mt-1">
              過去に生成した記事とSNS投稿を管理します
            </p>
          </div>
        </div>

        {/* Search */}
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="記事を検索..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList>
            <TabsTrigger value="articles" className="flex items-center gap-2">
              <FileText className="h-4 w-4" />
              記事
              {articles && <Badge variant="secondary" className="ml-1">{articles.length}</Badge>}
            </TabsTrigger>
            <TabsTrigger value="social" className="flex items-center gap-2">
              <Share2 className="h-4 w-4" />
              SNS投稿
              {socialPosts && <Badge variant="secondary" className="ml-1">{socialPosts.length}</Badge>}
            </TabsTrigger>
          </TabsList>

          {/* Articles Tab */}
          <TabsContent value="articles" className="mt-6">
            {isLoading ? (
              <div className="space-y-3">
                {[1, 2, 3, 4, 5].map((i) => (
                  <Card key={i}>
                    <CardContent className="p-4">
                      <Skeleton className="h-5 w-3/4 mb-2" />
                      <Skeleton className="h-4 w-1/2" />
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : !displayedArticles || displayedArticles.length === 0 ? (
              <Card>
                <CardContent className="p-12 text-center">
                  <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="font-semibold mb-2">
                    {searchQuery ? "検索結果がありません" : "記事がありません"}
                  </h3>
                  <p className="text-muted-foreground mb-4">
                    {searchQuery
                      ? "別のキーワードで検索してください"
                      : "AIを使って最初の記事を生成しましょう"}
                  </p>
                  {!searchQuery && (
                    <Button onClick={() => navigate("/generate")}>
                      記事を生成
                    </Button>
                  )}
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-3">
                {displayedArticles.map((article) => (
                  <Card
                    key={article.id}
                    className="cursor-pointer hover:shadow-md transition-shadow"
                    onClick={() => navigate(`/article/${article.id}`)}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1 min-w-0">
                          <h3 className="font-medium truncate">{article.title}</h3>
                          {article.summary && (
                            <p className="text-sm text-muted-foreground line-clamp-2 mt-1">
                              {article.summary}
                            </p>
                          )}
                          <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                            <span>{new Date(article.createdAt).toLocaleDateString("ja-JP")}</span>
                            <span>{article.wordCount || 0}文字</span>
                            {article.seoScore && (
                              <span className="text-green-600">SEO: {article.seoScore}</span>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          {getStatusBadge(article.status)}
                          <ArrowRight className="h-4 w-4 text-muted-foreground" />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          {/* Social Posts Tab */}
          <TabsContent value="social" className="mt-6">
            {postsLoading ? (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <Card key={i}>
                    <CardContent className="p-4">
                      <Skeleton className="h-4 w-24 mb-2" />
                      <Skeleton className="h-16 w-full mb-2" />
                      <Skeleton className="h-4 w-32" />
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : !socialPosts || socialPosts.length === 0 ? (
              <Card>
                <CardContent className="p-12 text-center">
                  <Share2 className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="font-semibold mb-2">SNS投稿がありません</h3>
                  <p className="text-muted-foreground mb-4">
                    記事からSNS投稿を生成してください
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {socialPosts.map((post) => {
                  const Icon = platformIcons[post.platform as keyof typeof platformIcons];
                  return (
                    <Card key={post.id}>
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center gap-2">
                            <Icon className="h-4 w-4" />
                            <span className="text-sm font-medium capitalize">{post.platform}</span>
                          </div>
                          {getStatusBadge(post.status)}
                        </div>
                        <p className="text-sm line-clamp-3 mb-3">{post.content}</p>
                        <div className="text-xs text-muted-foreground">
                          {new Date(post.createdAt).toLocaleDateString("ja-JP")}
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}
