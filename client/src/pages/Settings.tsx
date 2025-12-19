import { useAuth } from "@/_core/hooks/useAuth";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { trpc } from "@/lib/trpc";
import { User, CreditCard, Bell, Shield, LogOut, Check, Sparkles } from "lucide-react";
import { toast } from "sonner";

export default function Settings() {
  const { user, logout } = useAuth();
  const { data: subscription } = trpc.subscription.current.useQuery();

  const handleLogout = async () => {
    try {
      await logout();
      toast.success("ログアウトしました");
    } catch (error) {
      toast.error("ログアウトに失敗しました");
    }
  };

  const plans = [
    {
      name: "Free",
      price: "¥0",
      period: "/月",
      features: ["月5記事まで生成", "月20 SNS投稿まで", "基本エディタ機能"],
      current: subscription?.status === "free",
    },
    {
      name: "Starter",
      price: "¥2,980",
      period: "/月",
      features: ["月30記事まで生成", "月100 SNS投稿まで", "全エディタ機能", "投稿カレンダー", "メールサポート"],
      current: subscription?.status === "starter",
      popular: true,
    },
    {
      name: "Pro",
      price: "¥9,800",
      period: "/月",
      features: ["無制限の記事生成", "無制限のSNS投稿", "全機能利用可能", "優先サポート", "APIアクセス"],
      current: subscription?.status === "pro",
    },
  ];

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto space-y-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">設定</h1>
          <p className="text-muted-foreground mt-1">
            アカウントとサブスクリプションを管理します
          </p>
        </div>

        {/* Profile Section */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5" />
              プロフィール
            </CardTitle>
            <CardDescription>アカウント情報</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
                <User className="h-8 w-8 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold text-lg">{user?.name || "ユーザー"}</h3>
                <p className="text-muted-foreground">{user?.email || "メールアドレス未設定"}</p>
              </div>
            </div>
            <Separator />
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-muted-foreground">アカウント作成日</span>
                <p className="font-medium">
                  {user?.createdAt
                    ? new Date(user.createdAt).toLocaleDateString("ja-JP")
                    : "-"}
                </p>
              </div>
              <div>
                <span className="text-muted-foreground">最終ログイン</span>
                <p className="font-medium">
                  {user?.lastSignedIn
                    ? new Date(user.lastSignedIn).toLocaleDateString("ja-JP")
                    : "-"}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Subscription Section */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CreditCard className="h-5 w-5" />
              サブスクリプション
            </CardTitle>
            <CardDescription>現在のプランと利用状況</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
              <div>
                <span className="text-sm text-muted-foreground">現在のプラン</span>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-xl font-bold capitalize">
                    {subscription?.status || "Free"}
                  </span>
                  <Badge variant="secondary">アクティブ</Badge>
                </div>
              </div>
              {subscription?.endDate && (
                <div className="text-right">
                  <span className="text-sm text-muted-foreground">次回更新日</span>
                  <p className="font-medium">
                    {new Date(subscription.endDate).toLocaleDateString("ja-JP")}
                  </p>
                </div>
              )}
            </div>

            <div className="grid md:grid-cols-3 gap-4">
              {plans.map((plan, index) => (
                <div
                  key={index}
                  className={`relative p-4 rounded-lg border ${
                    plan.current
                      ? "border-primary bg-primary/5"
                      : "border-border hover:border-primary/50"
                  } transition-colors`}
                >
                  {plan.popular && !plan.current && (
                    <Badge className="absolute -top-2 left-1/2 -translate-x-1/2">
                      人気
                    </Badge>
                  )}
                  {plan.current && (
                    <Badge className="absolute -top-2 left-1/2 -translate-x-1/2 bg-primary">
                      現在のプラン
                    </Badge>
                  )}
                  <div className="text-center mb-4 pt-2">
                    <h3 className="font-semibold">{plan.name}</h3>
                    <div className="mt-2">
                      <span className="text-2xl font-bold">{plan.price}</span>
                      <span className="text-muted-foreground text-sm">{plan.period}</span>
                    </div>
                  </div>
                  <ul className="space-y-2 mb-4">
                    {plan.features.map((feature, i) => (
                      <li key={i} className="flex items-center gap-2 text-sm">
                        <Check className="h-4 w-4 text-primary" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                  <Button
                    variant={plan.current ? "outline" : "default"}
                    className="w-full"
                    disabled={plan.current}
                    onClick={() => toast.info("Stripe連携後に利用可能になります")}
                  >
                    {plan.current ? "現在のプラン" : "アップグレード"}
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Notifications Section */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bell className="h-5 w-5" />
              通知設定
            </CardTitle>
            <CardDescription>通知の受け取り方を設定します</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground text-sm">
              通知設定機能は近日公開予定です。
            </p>
          </CardContent>
        </Card>

        {/* Security Section */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5" />
              セキュリティ
            </CardTitle>
            <CardDescription>アカウントのセキュリティ設定</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-medium">ログアウト</h4>
                <p className="text-sm text-muted-foreground">
                  現在のセッションからログアウトします
                </p>
              </div>
              <Button variant="outline" onClick={handleLogout}>
                <LogOut className="mr-2 h-4 w-4" />
                ログアウト
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
