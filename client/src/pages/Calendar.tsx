import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";
import { useState, useMemo } from "react";
import { ChevronLeft, ChevronRight, Twitter, Facebook, Linkedin, Instagram } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

const platformIcons = {
  twitter: Twitter,
  facebook: Facebook,
  linkedin: Linkedin,
  instagram: Instagram,
};

const platformColors = {
  twitter: "bg-sky-500",
  facebook: "bg-blue-600",
  linkedin: "bg-blue-700",
  instagram: "bg-pink-500",
};

export default function Calendar() {
  const [currentDate, setCurrentDate] = useState(new Date());

  const { startDate, endDate } = useMemo(() => {
    const start = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
    const end = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);
    return { startDate: start, endDate: end };
  }, [currentDate]);

  const { data: scheduledPosts, isLoading } = trpc.socialPosts.getScheduled.useQuery({
    startDate: startDate.toISOString(),
    endDate: endDate.toISOString(),
  });

  const calendarDays = useMemo(() => {
    const days = [];
    const firstDay = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
    const lastDay = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);
    
    // Add empty cells for days before the first day of the month
    const startDayOfWeek = firstDay.getDay();
    for (let i = 0; i < startDayOfWeek; i++) {
      days.push({ date: null, posts: [] });
    }
    
    // Add days of the month
    for (let day = 1; day <= lastDay.getDate(); day++) {
      const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
      const postsForDay = scheduledPosts?.filter((post) => {
        if (!post.scheduledAt) return false;
        const postDate = new Date(post.scheduledAt);
        return postDate.getDate() === day &&
               postDate.getMonth() === currentDate.getMonth() &&
               postDate.getFullYear() === currentDate.getFullYear();
      }) || [];
      days.push({ date, posts: postsForDay });
    }
    
    return days;
  }, [currentDate, scheduledPosts]);

  const goToPreviousMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const goToNextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  const goToToday = () => {
    setCurrentDate(new Date());
  };

  const monthYear = currentDate.toLocaleDateString("ja-JP", {
    year: "numeric",
    month: "long",
  });

  const weekDays = ["日", "月", "火", "水", "木", "金", "土"];
  const today = new Date();

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">投稿カレンダー</h1>
            <p className="text-muted-foreground mt-1">
              SNS投稿のスケジュールを管理します
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="icon" onClick={goToPreviousMonth}>
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button variant="outline" onClick={goToToday}>
              今日
            </Button>
            <Button variant="outline" size="icon" onClick={goToNextMonth}>
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xl">{monthYear}</CardTitle>
          </CardHeader>
          <CardContent>
            {/* Week day headers */}
            <div className="grid grid-cols-7 gap-1 mb-2">
              {weekDays.map((day, index) => (
                <div
                  key={day}
                  className={`text-center text-sm font-medium py-2 ${
                    index === 0 ? "text-red-500" : index === 6 ? "text-blue-500" : "text-muted-foreground"
                  }`}
                >
                  {day}
                </div>
              ))}
            </div>

            {/* Calendar grid */}
            {isLoading ? (
              <div className="grid grid-cols-7 gap-1">
                {Array.from({ length: 35 }).map((_, i) => (
                  <Skeleton key={i} className="h-24 rounded-lg" />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-7 gap-1">
                {calendarDays.map((day, index) => {
                  if (!day.date) {
                    return <div key={index} className="h-24 bg-muted/30 rounded-lg" />;
                  }

                  const isToday =
                    day.date.getDate() === today.getDate() &&
                    day.date.getMonth() === today.getMonth() &&
                    day.date.getFullYear() === today.getFullYear();

                  const dayOfWeek = day.date.getDay();
                  const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;

                  return (
                    <div
                      key={index}
                      className={`h-24 p-2 rounded-lg border ${
                        isToday
                          ? "border-primary bg-primary/5"
                          : "border-border hover:border-primary/50"
                      } transition-colors`}
                    >
                      <div
                        className={`text-sm font-medium mb-1 ${
                          dayOfWeek === 0
                            ? "text-red-500"
                            : dayOfWeek === 6
                            ? "text-blue-500"
                            : ""
                        }`}
                      >
                        {day.date.getDate()}
                      </div>
                      <div className="space-y-1 overflow-hidden">
                        {day.posts.slice(0, 3).map((post) => {
                          const Icon = platformIcons[post.platform as keyof typeof platformIcons];
                          const bgColor = platformColors[post.platform as keyof typeof platformColors];
                          return (
                            <div
                              key={post.id}
                              className={`flex items-center gap-1 px-1.5 py-0.5 rounded text-xs text-white ${bgColor}`}
                            >
                              <Icon className="h-3 w-3 flex-shrink-0" />
                              <span className="truncate">{post.content.slice(0, 15)}...</span>
                            </div>
                          );
                        })}
                        {day.posts.length > 3 && (
                          <div className="text-xs text-muted-foreground">
                            +{day.posts.length - 3}件
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Legend */}
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-6 flex-wrap">
              <span className="text-sm text-muted-foreground">プラットフォーム:</span>
              {Object.entries(platformColors).map(([platform, color]) => {
                const Icon = platformIcons[platform as keyof typeof platformIcons];
                return (
                  <div key={platform} className="flex items-center gap-2">
                    <div className={`w-4 h-4 rounded ${color} flex items-center justify-center`}>
                      <Icon className="h-2.5 w-2.5 text-white" />
                    </div>
                    <span className="text-sm capitalize">{platform}</span>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
