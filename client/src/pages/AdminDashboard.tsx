import { Activity, BarChart3, BriefcaseBusiness, FileText, MessageSquare, ShieldCheck, Trash2, TrendingUp, UserCheck, Users } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/_core/hooks/useAuth";
import DashboardLayout from "@/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { trpc } from "@/lib/trpc";

const eventLabels: Record<string, string> = {
  dashboard_viewed: "Viewed dashboard",
  resume_analyzed: "Analyzed a resume",
  resume_rewritten: "Rewrote a resume",
  interview_started: "Started interview practice",
  interview_completed: "Completed interview practice",
  linkedin_analyzed: "Analyzed LinkedIn profile",
  onboarding_completed: "Completed onboarding",
  feedback_submitted: "Submitted feedback",
};

export default function AdminDashboard() {
  const { user, loading } = useAuth();
  const isAdmin = user?.role === "admin";
  const utils = trpc.useUtils();
  const overview = trpc.admin.overview.useQuery(undefined, { enabled: isAdmin });
  const feedback = trpc.admin.listFeedback.useQuery(undefined, { enabled: isAdmin });
  const users = trpc.admin.listUsers.useQuery(undefined, { enabled: isAdmin });
  const deleteFeedback = trpc.admin.deleteFeedback.useMutation({
    onSuccess: async () => {
      await Promise.all([utils.admin.listFeedback.invalidate(), utils.admin.overview.invalidate()]);
      toast.success("Feedback deleted.");
    },
    onError: (error) => toast.error(error.message),
  });
  const updateRole = trpc.admin.updateUserRole.useMutation({
    onSuccess: async () => {
      await utils.admin.listUsers.invalidate();
      toast.success("User role updated.");
    },
    onError: (error) => toast.error(error.message),
  });

  if (loading) return <div className="flex min-h-screen items-center justify-center text-muted-foreground">Loading admin workspace...</div>;
  if (!isAdmin) {
    return <DashboardLayout><Card className="mx-auto max-w-xl border-destructive/30"><CardHeader><CardTitle>Admin access required</CardTitle><CardDescription>Your account does not have access to this workspace.</CardDescription></CardHeader></Card></DashboardLayout>;
  }

  const stats = [
    { label: "Users", value: overview.data?.users ?? 0, icon: Users, detail: "Registered accounts" },
    { label: "Onboarding complete", value: `${overview.data?.onboardingCompletionRate ?? 0}%`, icon: UserCheck, detail: "Profile completion rate" },
    { label: "Active this week", value: overview.data?.activeUsers7d ?? 0, icon: TrendingUp, detail: "Unique users in 7 days" },
    { label: "Active this month", value: overview.data?.activeUsers30d ?? 0, icon: Activity, detail: "Unique users in 30 days" },
    { label: "Resumes", value: overview.data?.resumes ?? 0, icon: FileText, detail: "Analyses stored" },
    { label: "Interviews", value: overview.data?.interviews ?? 0, icon: BriefcaseBusiness, detail: "Practice sessions" },
    { label: "Feedback", value: overview.data?.feedback ?? 0, icon: MessageSquare, detail: "User submissions" },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div className="space-y-2"><div className="flex items-center gap-3"><ShieldCheck className="h-7 w-7 text-accent" /><h1 className="text-3xl font-bold tracking-tight">Admin Dashboard</h1></div><p className="text-lg text-muted-foreground">Monitor Hirix usage, understand engagement, and keep user feedback actionable.</p></div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7">
          {stats.map((stat) => { const Icon = stat.icon; return <Card key={stat.label}><CardContent className="flex h-full items-start justify-between gap-3 p-5"><div><p className="text-sm text-muted-foreground">{stat.label}</p><p className="mt-1 text-3xl font-bold">{stat.value}</p><p className="mt-2 text-xs text-muted-foreground">{stat.detail}</p></div><Icon className="h-5 w-5 shrink-0 text-accent" /></CardContent></Card>; })}
        </div>

        <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
          <Card><CardHeader><CardTitle className="flex items-center gap-2"><BarChart3 className="h-5 w-5 text-accent" />Feature usage</CardTitle><CardDescription>Tracked feature events over the last 30 days.</CardDescription></CardHeader><CardContent>{overview.isLoading ? <p className="text-muted-foreground">Loading usage...</p> : overview.data?.featureUsage?.length ? <div className="space-y-4">{overview.data.featureUsage.map((item) => <div key={item.eventType} className="flex items-center justify-between gap-4"><span className="text-sm">{eventLabels[item.eventType] || item.eventType}</span><span className="rounded-full bg-accent/10 px-2.5 py-1 text-sm font-semibold text-accent">{item.count}</span></div>)}</div> : <p className="text-muted-foreground">Activity will appear as users work through Hirix.</p>}</CardContent></Card>
          <Card><CardHeader><CardTitle>Recent activity</CardTitle><CardDescription>The latest user actions across the platform.</CardDescription></CardHeader><CardContent>{overview.isLoading ? <p className="text-muted-foreground">Loading activity...</p> : overview.data?.recentActivity?.length ? <Table><TableHeader><TableRow><TableHead>User</TableHead><TableHead>Action</TableHead><TableHead className="text-right">When</TableHead></TableRow></TableHeader><TableBody>{overview.data.recentActivity.map((item) => <TableRow key={item.id}><TableCell><div className="font-medium">{item.userName || "Unnamed user"}</div><div className="text-xs text-muted-foreground">{item.userEmail || "No email"}</div></TableCell><TableCell>{eventLabels[item.eventType] || item.eventType}</TableCell><TableCell className="text-right text-sm text-muted-foreground">{new Date(item.createdAt).toLocaleString()}</TableCell></TableRow>)}</TableBody></Table> : <p className="text-muted-foreground">No activity has been recorded yet.</p>}</CardContent></Card>
        </div>

        <Card><CardHeader><CardTitle>Recent feedback</CardTitle><CardDescription>Latest user reports and product suggestions.</CardDescription></CardHeader><CardContent>{feedback.isLoading ? <p className="text-muted-foreground">Loading feedback...</p> : feedback.isError ? <p className="text-destructive">Could not load feedback. Refresh the page and try again.</p> : feedback.data?.length ? <Table><TableHeader><TableRow><TableHead>From</TableHead><TableHead>Area</TableHead><TableHead>Message</TableHead><TableHead>Rating</TableHead><TableHead>Received</TableHead><TableHead className="text-right">Action</TableHead></TableRow></TableHeader><TableBody>{feedback.data.map((item) => <TableRow key={item.id}><TableCell>{item.userName || item.email || "Anonymous"}</TableCell><TableCell className="capitalize">{item.type}</TableCell><TableCell className="max-w-md whitespace-normal">{item.message}</TableCell><TableCell>{item.rating ? `${item.rating}/5` : "—"}</TableCell><TableCell>{new Date(item.createdAt).toLocaleDateString()}</TableCell><TableCell className="text-right"><Button variant="ghost" size="icon" aria-label="Delete feedback" disabled={deleteFeedback.isPending} onClick={() => deleteFeedback.mutate({ id: item.id })}><Trash2 className="h-4 w-4 text-destructive" /></Button></TableCell></TableRow>)}</TableBody></Table> : <p className="text-muted-foreground">No feedback has been submitted yet.</p>}</CardContent></Card>

        <Card><CardHeader><CardTitle>User access</CardTitle><CardDescription>Promote trusted accounts or remove admin access without reloading the page.</CardDescription></CardHeader><CardContent>{users.isLoading ? <p className="text-muted-foreground">Loading users...</p> : users.isError ? <p className="text-destructive">Could not load users.</p> : <Table><TableHeader><TableRow><TableHead>User</TableHead><TableHead>Profile</TableHead><TableHead>Role</TableHead><TableHead>Last sign in</TableHead><TableHead>Joined</TableHead></TableRow></TableHeader><TableBody>{users.data?.map((account) => <TableRow key={account.id}><TableCell><div className="font-medium">{account.name || "Unnamed user"}</div><div className="text-xs text-muted-foreground">{account.email || "No email"}</div></TableCell><TableCell>{account.profileCompleted ? "Complete" : "Incomplete"}</TableCell><TableCell><select aria-label={`Role for ${account.email || account.id}`} value={account.role} disabled={updateRole.isPending || account.id === user.id} onChange={(event) => updateRole.mutate({ userId: account.id, role: event.target.value as "user" | "admin" })} className="rounded-md border border-input bg-background px-2 py-1 text-sm"><option value="user">User</option><option value="admin">Admin</option></select></TableCell><TableCell>{account.lastSignedIn ? new Date(account.lastSignedIn).toLocaleDateString() : "—"}</TableCell><TableCell>{new Date(account.createdAt).toLocaleDateString()}</TableCell></TableRow>)}</TableBody></Table>}</CardContent></Card>
      </div>
    </DashboardLayout>
  );
}
