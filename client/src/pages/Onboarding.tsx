import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { BriefcaseBusiness, CheckCircle2, Target } from "lucide-react";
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

export default function Onboarding() {
  const { isAuthenticated, loading } = useAuth();
  const [, navigate] = useLocation();
  const profileQuery = trpc.profile.getProfile.useQuery(undefined, { enabled: isAuthenticated });
  const completeProfile = trpc.profile.completeProfile.useMutation();
  const [targetJobRole, setTargetJobRole] = useState("");
  const [experienceLevel, setExperienceLevel] = useState<ExperienceLevel | "">("");
  const [industry, setIndustry] = useState("");

  useEffect(() => {
    if (!loading && !isAuthenticated) navigate("/");
  }, [isAuthenticated, loading, navigate]);

  useEffect(() => {
    const profile = profileQuery.data;
    if (!profile) return;
    if (profile.profileCompleted) {
      navigate("/dashboard");
      return;
    }
    setTargetJobRole(profile.targetJobRole ?? "");
    setExperienceLevel((profile.experienceLevel as ExperienceLevel) || "");
    setIndustry(profile.industry ?? "");
  }, [profileQuery.data, navigate]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!experienceLevel) {
      toast.error("Choose your experience level to continue.");
      return;
    }
    try {
      await completeProfile.mutateAsync({ targetJobRole, experienceLevel, industry });
      await profileQuery.refetch();
      toast.success("Your Hirix profile is ready.");
      navigate("/dashboard");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "We could not save your profile.");
    }
  };

  if (loading || !isAuthenticated) return null;
  if (profileQuery.isLoading) return <div className="flex min-h-screen items-center justify-center text-muted-foreground">Loading your onboarding...</div>;
  if (profileQuery.isError || !profileQuery.data) {
    return (
      <DashboardLayout>
        <Card className="max-w-xl border-destructive/30">
          <CardHeader><CardTitle>We could not start onboarding</CardTitle><CardDescription>Retry to load your profile before continuing.</CardDescription></CardHeader>
          <CardContent><Button onClick={() => profileQuery.refetch()} disabled={profileQuery.isFetching}>Retry</Button></CardContent>
        </Card>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-3xl space-y-8">
        <div className="space-y-3">
          <div className="inline-flex items-center gap-2 rounded-full bg-accent/10 px-3 py-1 text-sm font-medium text-accent">
            <CheckCircle2 className="h-4 w-4" /> Personalize your career workspace
          </div>
          <h1 className="text-3xl font-bold tracking-tight md:text-4xl">Make Hirix work for your next move</h1>
          <p className="max-w-2xl text-lg text-muted-foreground">Tell us what you are targeting so resume analysis, interview practice, and LinkedIn guidance can stay focused.</p>
        </div>
        <Card className="border-accent/20 shadow-sm">
          <CardHeader>
            <CardTitle>Career profile</CardTitle>
            <CardDescription>You can update these details later from Profile Settings.</CardDescription>
          </CardHeader>
          <CardContent>
            <form className="space-y-6" onSubmit={handleSubmit}>
              <div className="space-y-2">
                <Label htmlFor="target-job-role"><Target className="mr-2 inline h-4 w-4" />Target job role</Label>
                <Input id="target-job-role" required minLength={2} value={targetJobRole} onChange={(event) => setTargetJobRole(event.target.value)} placeholder="e.g. Product Marketing Manager" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="experience-level"><BriefcaseBusiness className="mr-2 inline h-4 w-4" />Experience level</Label>
                <select id="experience-level" required value={experienceLevel} onChange={(event) => setExperienceLevel(event.target.value as ExperienceLevel)} className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground shadow-sm outline-none focus:ring-2 focus:ring-ring">
                  <option value="">Select your level</option>
                  {experienceOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                </select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="industry">Target industry</Label>
                <Input id="industry" required minLength={2} value={industry} onChange={(event) => setIndustry(event.target.value)} placeholder="e.g. Technology, healthcare, finance" />
              </div>
              <Button type="submit" className="w-full" disabled={completeProfile.isPending}>{completeProfile.isPending ? "Saving your profile..." : "Continue to my dashboard"}</Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
