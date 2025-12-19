import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";
import Dashboard from "./pages/Dashboard";
import ArticleGenerator from "./pages/ArticleGenerator";
import ArticleEditor from "./pages/ArticleEditor";
import SocialPosts from "./pages/SocialPosts";
import Calendar from "./pages/Calendar";
import ContentHistory from "./pages/ContentHistory";
import Settings from "./pages/Settings";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/dashboard" component={Dashboard} />
      <Route path="/generate" component={ArticleGenerator} />
      <Route path="/article/:id" component={ArticleEditor} />
      <Route path="/social" component={SocialPosts} />
      <Route path="/calendar" component={Calendar} />
      <Route path="/history" component={ContentHistory} />
      <Route path="/settings" component={Settings} />
      <Route path="/404" component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
