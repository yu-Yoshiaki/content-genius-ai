import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";
import { useState } from "react";
import { Sparkles, X, Loader2, FileText } from "lucide-react";
import { useLocation } from "wouter";
import { toast } from "sonner";

export default function ArticleGenerator() {
  const [, navigate] = useLocation();
  const [keywords, setKeywords] = useState<string[]>([]);
  const [currentKeyword, setCurrentKeyword] = useState("");
  const [tone, setTone] = useState<"professional" | "casual" | "friendly" | "authoritative">("professional");
  const [length, setLength] = useState<"short" | "medium" | "long">("medium");

  const generateMutation = trpc.articles.generate.useMutation({
    onSuccess: (article) => {
      toast.success("記事が生成されました！");
      navigate(`/article/${article.id}`);
    },
    onError: (error) => {
      toast.error("記事の生成に失敗しました: " + error.message);
    },
  });

  const handleAddKeyword = () => {
    if (currentKeyword.trim() && keywords.length < 5) {
      setKeywords([...keywords, currentKeyword.trim()]);
      setCurrentKeyword("");
    }
  };

  const handleRemoveKeyword = (index: number) => {
    setKeywords(keywords.filter((_, i) => i !== index));
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleAddKeyword();
    }
  };

  const handleGenerate = () => {
    if (keywords.length === 0) {
      toast.error("少なくとも1つのキーワードを入力してください");
      return;
    }
    generateMutation.mutate({ keywords, tone, length });
  };

  return (
    <DashboardLayout>
      <div className="max-w-3xl mx-auto space-y-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">AI記事生成</h1>
          <p className="text-muted-foreground mt-1">
            キーワードを入力して、SEOに最適化されたブログ記事を自動生成します
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-primary" />
              記事を生成
            </CardTitle>
            <CardDescription>
              キーワードを入力し、記事のトーンと長さを選択してください
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Keywords Input */}
            <div className="space-y-2">
              <Label htmlFor="keywords">キーワード（最大5つ）</Label>
              <div className="flex gap-2">
                <Input
                  id="keywords"
                  placeholder="キーワードを入力してEnter"
                  value={currentKeyword}
                  onChange={(e) => setCurrentKeyword(e.target.value)}
                  onKeyDown={handleKeyDown}
                  disabled={keywords.length >= 5 || generateMutation.isPending}
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleAddKeyword}
                  disabled={keywords.length >= 5 || !currentKeyword.trim() || generateMutation.isPending}
                >
                  追加
                </Button>
              </div>
              {keywords.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-2">
                  {keywords.map((keyword, index) => (
                    <Badge key={index} variant="secondary" className="px-3 py-1">
                      {keyword}
                      <button
                        type="button"
                        onClick={() => handleRemoveKeyword(index)}
                        className="ml-2 hover:text-destructive"
                        disabled={generateMutation.isPending}
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
              )}
            </div>

            {/* Tone Selection */}
            <div className="space-y-2">
              <Label htmlFor="tone">記事のトーン</Label>
              <Select value={tone} onValueChange={(v) => setTone(v as typeof tone)} disabled={generateMutation.isPending}>
                <SelectTrigger id="tone">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="professional">プロフェッショナル</SelectItem>
                  <SelectItem value="casual">カジュアル</SelectItem>
                  <SelectItem value="friendly">フレンドリー</SelectItem>
                  <SelectItem value="authoritative">権威的</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Length Selection */}
            <div className="space-y-2">
              <Label htmlFor="length">記事の長さ</Label>
              <Select value={length} onValueChange={(v) => setLength(v as typeof length)} disabled={generateMutation.isPending}>
                <SelectTrigger id="length">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="short">短め（約500文字）</SelectItem>
                  <SelectItem value="medium">標準（約1000文字）</SelectItem>
                  <SelectItem value="long">長め（約2000文字）</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Generate Button */}
            <Button
              className="w-full"
              size="lg"
              onClick={handleGenerate}
              disabled={keywords.length === 0 || generateMutation.isPending}
            >
              {generateMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  生成中...
                </>
              ) : (
                <>
                  <Sparkles className="mr-2 h-4 w-4" />
                  記事を生成
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        {/* Tips Card */}
        <Card className="bg-muted/50">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <FileText className="h-4 w-4" />
              ヒント
            </CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground space-y-2">
            <p>• 具体的なキーワードを使用すると、より関連性の高い記事が生成されます</p>
            <p>• 複数のキーワードを組み合わせることで、より詳細な記事を作成できます</p>
            <p>• 生成後、エディタで自由に編集・調整が可能です</p>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
