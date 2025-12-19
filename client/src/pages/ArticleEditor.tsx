import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";
import { useState, useEffect } from "react";
import { Save, Share2, Loader2, ArrowLeft, Trash2 } from "lucide-react";
import { useLocation, useParams } from "wouter";
import { toast } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

export default function ArticleEditor() {
  const params = useParams<{ id: string }>();
  const [, navigate] = useLocation();
  const articleId = parseInt(params.id || "0");

  const { data: article, isLoading } = trpc.articles.get.useQuery(
    { id: articleId },
    { enabled: articleId > 0 }
  );

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [summary, setSummary] = useState("");
  const [status, setStatus] = useState<"draft" | "published" | "archived">("draft");

  useEffect(() => {
    if (article) {
      setTitle(article.title);
      setContent(article.content);
      setSummary(article.summary || "");
      setStatus(article.status);
    }
  }, [article]);

  const utils = trpc.useUtils();

  const updateMutation = trpc.articles.update.useMutation({
    onSuccess: () => {
      toast.success("記事を保存しました");
      utils.articles.get.invalidate({ id: articleId });
    },
    onError: (error) => {
      toast.error("保存に失敗しました: " + error.message);
    },
  });

  const deleteMutation = trpc.articles.delete.useMutation({
    onSuccess: () => {
      toast.success("記事を削除しました");
      navigate("/history");
    },
    onError: (error) => {
      toast.error("削除に失敗しました: " + error.message);
    },
  });

  const repurposeMutation = trpc.socialPosts.repurpose.useMutation({
    onSuccess: (posts) => {
      toast.success(`${posts.length}件のSNS投稿を生成しました`);
      navigate("/social");
    },
    onError: (error) => {
      toast.error("SNS投稿の生成に失敗しました: " + error.message);
    },
  });

  const handleSave = () => {
    updateMutation.mutate({
      id: articleId,
      title,
      content,
      summary,
      status,
    });
  };

  const handleDelete = () => {
    deleteMutation.mutate({ id: articleId });
  };

  const handleRepurpose = () => {
    repurposeMutation.mutate({
      articleId,
      platforms: ["twitter", "facebook"],
    });
  };

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="max-w-4xl mx-auto space-y-6">
          <Skeleton className="h-10 w-64" />
          <Card>
            <CardContent className="p-6 space-y-4">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-64 w-full" />
              <Skeleton className="h-20 w-full" />
            </CardContent>
          </Card>
        </div>
      </DashboardLayout>
    );
  }

  if (!article) {
    return (
      <DashboardLayout>
        <div className="max-w-4xl mx-auto text-center py-12">
          <h2 className="text-2xl font-bold mb-4">記事が見つかりません</h2>
          <Button onClick={() => navigate("/history")}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            履歴に戻る
          </Button>
        </div>
      </DashboardLayout>
    );
  }

  const keywords = article.keywords ? JSON.parse(article.keywords) : [];

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => navigate("/history")}>
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              <h1 className="text-2xl font-bold">記事を編集</h1>
              <p className="text-sm text-muted-foreground">
                作成日: {new Date(article.createdAt).toLocaleDateString("ja-JP")}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="outline" size="icon">
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>記事を削除しますか？</AlertDialogTitle>
                  <AlertDialogDescription>
                    この操作は取り消せません。記事は完全に削除されます。
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>キャンセル</AlertDialogCancel>
                  <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground">
                    削除
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
            <Button variant="outline" onClick={handleRepurpose} disabled={repurposeMutation.isPending}>
              {repurposeMutation.isPending ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Share2 className="mr-2 h-4 w-4" />
              )}
              SNS投稿を生成
            </Button>
            <Button onClick={handleSave} disabled={updateMutation.isPending}>
              {updateMutation.isPending ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Save className="mr-2 h-4 w-4" />
              )}
              保存
            </Button>
          </div>
        </div>

        {/* Meta Info */}
        <div className="flex items-center gap-4 flex-wrap">
          {keywords.length > 0 && (
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground">キーワード:</span>
              {keywords.map((kw: string, i: number) => (
                <Badge key={i} variant="secondary">{kw}</Badge>
              ))}
            </div>
          )}
          {article.seoScore && (
            <Badge variant="outline" className="bg-green-500/10 text-green-600">
              SEOスコア: {article.seoScore}
            </Badge>
          )}
          <Badge variant="outline">
            {article.wordCount || 0}文字
          </Badge>
        </div>

        {/* Editor */}
        <Card>
          <CardContent className="p-6 space-y-6">
            <div className="space-y-2">
              <Label htmlFor="title">タイトル</Label>
              <Input
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="記事のタイトル"
                className="text-lg font-medium"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="content">本文</Label>
              <Textarea
                id="content"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="記事の本文"
                className="min-h-[400px] font-mono text-sm"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="summary">要約</Label>
              <Textarea
                id="summary"
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                placeholder="記事の要約"
                className="min-h-[100px]"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="status">ステータス</Label>
              <Select value={status} onValueChange={(v) => setStatus(v as typeof status)}>
                <SelectTrigger id="status" className="w-48">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="draft">下書き</SelectItem>
                  <SelectItem value="published">公開済み</SelectItem>
                  <SelectItem value="archived">アーカイブ</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
