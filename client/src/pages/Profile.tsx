import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { BriefcaseBusiness, LogOut, Mail, User } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/_core/hooks/useAuth";
import DashboardLayout from "@/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { trpc } from "@/lib/trpc";

const experienceOptions = [
  { value: "entry", label: "Entry level" },
  { value: "mid", label: "Mid level" },
  { value: "senior", label: "Senior level" },
  { value: "lead", label: "Lead / executive" },
] as const;
type ExperienceLevel = (typeof experienceOptions)[number]["value"];

export default function Profile() {
  const { user, isAuthenticated, loading, logout } = useAuth();
  const [, navigate] = useLocation();
  const profileQuery = trpc.profile.getProfile.useQuery(undefined, { enabled: isAuthenticated });
  const utils = trpc.useUtils();
  const updateProfile = trpc.profile.updateProfile.useMutation({
    onSuccess: async () => {
      await Promise.all([profileQuery.refetch(), utils.auth.me.invalidate()]);
      toast.success("Profile changes saved.");
    },
    onError: (error) => toast.error(error.message),
  });
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [targetJobRole, setTargetJobRole] = useState("");
  const [experienceLevel, setExperienceLevel] = useState<ExperienceLevel | "">("");
  const [industry, setIndustry] = useState("");

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      navigate("/");
      return;
    }
    if (profileQuery.data && (!profileQuery.data.profileCompleted || !profileQuery.data.onboardingTutorialCompleted)) navigate("/onboarding");
  }, [isAuthenticated, loading, navigate, profileQuery.data]);

  useEffect(() => {
    const profile = profileQuery.data;
    if (!profile) return;
    setName(profile.name ?? "");
    setEmail(profile.email ?? "");
    setTargetJobRole(profile.targetJobRole ?? "");
    setExperienceLevel((profile.experienceLevel as ExperienceLevel) || "");
    setIndustry(profile.industry ?? "");
  }, [profileQuery.data]);

  const handleSave = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!experienceLevel) {
      toast.error("Choose your experience level.");
      return;
    }
    await updateProfile.mutateAsync({ name, email, targetJobRole, experienceLevel, industry });
  };

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  if (loading || !isAuthenticated) return null;
  if (profileQuery.isLoading) return <div className="flex min-h-screen items-center justify-center text-muted-foreground">Loading your profile...</div>;
  if (profileQuery.isError || !profileQuery.data) {
    return (
      <DashboardLayout>
        <Card className="max-w-xl border-destructive/30">
          <CardHeader><CardTitle>We could not load your profile</CardTitle><CardDescription>Retry to load your saved account and career details.</CardDescription></CardHeader>
          <CardContent><Button onClick={() => profileQuery.refetch()} disabled={profileQuery.isFetching}>Retry</Button></CardContent>
        </Card>
      </DashboardLayout>
    );
  }
  if (!profileQuery.data.profileCompleted) return null;

  return (
    <DashboardLayout>
      <div className="max-w-2xl space-y-8">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight md:text-4xl">Profile Settings</h1>
          <p className="text-lg text-muted-foreground">Keep your account and career goals current so Hirix can give sharper guidance.</p>
        </div>

        <Card className="border-border/50">
          <CardHeader>
            <CardTitle>Account and career profile</CardTitle>
            <CardDescription>These details power personalization across your career tools.</CardDescription>
          </CardHeader>
          <CardContent>
            <form className="space-y-5" onSubmit={handleSave}>
              <div className="space-y-2"><Label htmlFor="profile-name"><User className="mr-2 inline h-4 w-4" />Full name</Label><Input id="profile-name" required minLength={2} value={name} onChange={(event) => setName(event.target.value)} /></div>
              <div className="space-y-2"><Label htmlFor="profile-email"><Mail className="mr-2 inline h-4 w-4" />Email</Label><Input id="profile-email" type="email" required value={email} onChange={(event) => setEmail(event.target.value)} /></div>
              <div className="space-y-2"><Label htmlFor="profile-role"><BriefcaseBusiness className="mr-2 inline h-4 w-4" />Target job role</Label><Input id="profile-role" required minLength={2} value={targetJobRole} onChange={(event) => setTargetJobRole(event.target.value)} placeholder="e.g. Senior Product Designer" /></div>
              <div className="space-y-2"><Label htmlFor="profile-level">Experience level</Label><select id="profile-level" required value={experienceLevel} onChange={(event) => setExperienceLevel(event.target.value as ExperienceLevel)} className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground shadow-sm outline-none focus:ring-2 focus:ring-ring"><option value="">Select your level</option>{experienceOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select></div>
              <div className="space-y-2"><Label htmlFor="profile-industry">Industry</Label><Input id="profile-industry" required minLength={2} value={industry} onChange={(event) => setIndustry(event.target.value)} placeholder="e.g. Technology" /></div>
              <Button type="submit" className="w-full" disabled={updateProfile.isPending}>{updateProfile.isPending ? "Saving changes..." : "Save changes"}</Button>
            </form>
          </CardContent>
        </Card>

        <Card className="border-border/50">
          <CardHeader><CardTitle>Account status</CardTitle><CardDescription>Your Hirix account details.</CardDescription></CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between border-b border-border/40 py-2"><span className="text-sm text-muted-foreground">Member since</span><span className="text-sm font-medium">{user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : "—"}</span></div>
            <div className="flex items-center justify-between border-b border-border/40 py-2"><span className="text-sm text-muted-foreground">Last sign in</span><span className="text-sm font-medium">{user?.lastSignedIn ? new Date(user.lastSignedIn).toLocaleDateString() : "—"}</span></div>
            <div className="flex items-center justify-between py-2"><span className="text-sm text-muted-foreground">Account type</span><span className="text-sm font-medium capitalize">{user?.role || "user"}</span></div>
          </CardContent>
        </Card>

        <Card className="border-destructive/50 bg-destructive/5"><CardHeader><CardTitle className="text-destructive">Account access</CardTitle><CardDescription>Sign out from this device.</CardDescription></CardHeader><CardContent><Button onClick={handleLogout} variant="outline" className="w-full gap-2 text-destructive hover:bg-destructive/10 hover:text-destructive"><LogOut className="h-4 w-4" />Sign out</Button></CardContent></Card>
      </div>
    </DashboardLayout>
  );
}
