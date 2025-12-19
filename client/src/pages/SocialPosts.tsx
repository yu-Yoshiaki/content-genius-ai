import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";
import { useState } from "react";
import { Twitter, Facebook, Linkedin, Instagram, Edit2, Trash2, Calendar, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const platformIcons = {
  twitter: Twitter,
  facebook: Facebook,
  linkedin: Linkedin,
  instagram: Instagram,
};

const platformColors = {
  twitter: "bg-sky-500/10 text-sky-500",
  facebook: "bg-blue-600/10 text-blue-600",
  linkedin: "bg-blue-700/10 text-blue-700",
  instagram: "bg-pink-500/10 text-pink-500",
};

const platformNames = {
  twitter: "X (Twitter)",
  facebook: "Facebook",
  linkedin: "LinkedIn",
  instagram: "Instagram",
};

export default function SocialPosts() {
  const { data: posts, isLoading } = trpc.socialPosts.list.useQuery();
  const [editingPost, setEditingPost] = useState<any>(null);
  const [editContent, setEditContent] = useState("");
  const [scheduleDate, setScheduleDate] = useState("");
  const [scheduleTime, setScheduleTime] = useState("");

  const utils = trpc.useUtils();

  const updateMutation = trpc.socialPosts.update.useMutation({
    onSuccess: () => {
      toast.success("投稿を更新しました");
      utils.socialPosts.list.invalidate();
      setEditingPost(null);
    },
    onError: (error) => {
      toast.error("更新に失敗しました: " + error.message);
    },
  });

  const deleteMutation = trpc.socialPosts.delete.useMutation({
    onSuccess: () => {
      toast.success("投稿を削除しました");
      utils.socialPosts.list.invalidate();
    },
    onError: (error) => {
      toast.error("削除に失敗しました: " + error.message);
    },
  });

  const handleEdit = (post: any) => {
    setEditingPost(post);
    setEditContent(post.content);
    if (post.scheduledAt) {
      const date = new Date(post.scheduledAt);
      setScheduleDate(date.toISOString().split("T")[0]);
      setScheduleTime(date.toTimeString().slice(0, 5));
    } else {
      setScheduleDate("");
      setScheduleTime("");
    }
  };

  const handleSave = () => {
    if (!editingPost) return;

    const scheduledAt = scheduleDate && scheduleTime
      ? new Date(`${scheduleDate}T${scheduleTime}`).toISOString()
      : null;

    updateMutation.mutate({
      id: editingPost.id,
      content: editContent,
      status: scheduledAt ? "scheduled" : "draft",
      scheduledAt,
    });
  };

  const handleDelete = (id: number) => {
    if (confirm("この投稿を削除しますか？")) {
      deleteMutation.mutate({ id });
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "draft":
        return <Badge variant="secondary">下書き</Badge>;
      case "scheduled":
        return <Badge className="bg-blue-500/10 text-blue-500">予約済み</Badge>;
      case "posted":
        return <Badge className="bg-green-500/10 text-green-500">投稿済み</Badge>;
      case "failed":
        return <Badge variant="destructive">失敗</Badge>;
      default:
        return null;
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">SNS投稿管理</h1>
          <p className="text-muted-foreground mt-1">
            生成したSNS投稿を編集・スケジュール管理します
          </p>
        </div>

        {isLoading ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Card key={i}>
                <CardContent className="p-4">
                  <Skeleton className="h-4 w-24 mb-2" />
                  <Skeleton className="h-20 w-full mb-2" />
                  <Skeleton className="h-4 w-32" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : !posts || posts.length === 0 ? (
          <Card>
            <CardContent className="p-12 text-center">
              <Twitter className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="font-semibold mb-2">SNS投稿がありません</h3>
              <p className="text-muted-foreground mb-4">
                記事からSNS投稿を生成してください
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {posts.map((post) => {
              const Icon = platformIcons[post.platform as keyof typeof platformIcons];
              const colorClass = platformColors[post.platform as keyof typeof platformColors];
              const platformName = platformNames[post.platform as keyof typeof platformNames];

              return (
                <Card key={post.id} className="group">
                  <CardHeader className="pb-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className={`w-8 h-8 rounded-lg ${colorClass} flex items-center justify-center`}>
                          <Icon className="h-4 w-4" />
                        </div>
                        <span className="font-medium text-sm">{platformName}</span>
                      </div>
                      {getStatusBadge(post.status)}
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <p className="text-sm line-clamp-4">{post.content}</p>
                    
                    {post.scheduledAt && (
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Calendar className="h-3 w-3" />
                        {new Date(post.scheduledAt).toLocaleString("ja-JP")}
                      </div>
                    )}

                    <div className="flex items-center gap-2 pt-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button variant="outline" size="sm" onClick={() => handleEdit(post)}>
                        <Edit2 className="h-3 w-3 mr-1" />
                        編集
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDelete(post.id)}
                        className="text-destructive hover:text-destructive"
                      >
                        <Trash2 className="h-3 w-3 mr-1" />
                        削除
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}

        {/* Edit Dialog */}
        <Dialog open={!!editingPost} onOpenChange={(open) => !open && setEditingPost(null)}>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>投稿を編集</DialogTitle>
              <DialogDescription>
                投稿内容を編集し、投稿日時をスケジュールできます
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>投稿内容</Label>
                <Textarea
                  value={editContent}
                  onChange={(e) => setEditContent(e.target.value)}
                  className="min-h-[150px]"
                />
                {editingPost?.platform === "twitter" && (
                  <p className="text-xs text-muted-foreground">
                    {editContent.length}/280文字
                  </p>
                )}
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>投稿日</Label>
                  <Input
                    type="date"
                    value={scheduleDate}
                    onChange={(e) => setScheduleDate(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>投稿時間</Label>
                  <Input
                    type="time"
                    value={scheduleTime}
                    onChange={(e) => setScheduleTime(e.target.value)}
                  />
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setEditingPost(null)}>
                キャンセル
              </Button>
              <Button onClick={handleSave} disabled={updateMutation.isPending}>
                {updateMutation.isPending ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : null}
                保存
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
}
