import { useEffect, useMemo, useState } from "react";
import { useLocation } from "wouter";
import {
  ArrowLeft,
  ArrowRight,
  BriefcaseBusiness,
  CheckCircle2,
  FileText,
  Linkedin,
  MessageSquare,
  Sparkles,
  Target,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/_core/hooks/useAuth";
import DashboardLayout from "@/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { trpc } from "@/lib/trpc";

const experienceOptions = [
  { value: "entry", label: "Entry level" },
  { value: "mid", label: "Mid level" },
  { value: "senior", label: "Senior level" },
  { value: "lead", label: "Lead / executive" },
] as const;

type ExperienceLevel = (typeof experienceOptions)[number]["value"];

const tutorialSteps = [
  {
    icon: FileText,
    eyebrow: "01 / Resume Analyzer",
    title: "Turn your resume into a stronger first impression",
    description: "Upload a PDF or DOCX and Hirix will surface ATS risks, missing keywords, formatting issues, and prioritized improvements.",
    points: ["Get an ATS compatibility score", "See practical, role-specific recommendations", "Rewrite and download an improved version"],
    href: "/resume-analyzer",
  },
  {
    icon: MessageSquare,
    eyebrow: "02 / Interview Preparation",
    title: "Practice with a coach that adapts to your target role",
    description: "Generate realistic questions for your target role, answer them at your own pace, and receive detailed coaching on every response.",
    points: ["Generate behavioral and role-specific questions", "Build confidence with guided practice", "Review answer-level feedback and scores"],
    href: "/interview-prep",
  },
  {
    icon: Linkedin,
    eyebrow: "03 / LinkedIn Optimizer",
    title: "Make your professional presence easier to discover",
    description: "Analyze your headline, summary, and experience to get recruiter-focused recommendations that sharpen your positioning.",
    points: ["See an overall profile score", "Improve your headline and summary", "Prioritize the changes with the biggest impact"],
    href: "/linkedin-optimizer",
  },
] as const;

export default function Onboarding() {
  const { isAuthenticated, loading } = useAuth();
  const [, navigate] = useLocation();
  const profileQuery = trpc.profile.getProfile.useQuery(undefined, { enabled: isAuthenticated });
  const utils = trpc.useUtils();
  const completeProfile = trpc.profile.completeProfile.useMutation();
  const completeTutorial = trpc.profile.completeTutorial.useMutation();
  const [step, setStep] = useState(0);
  const [targetJobRole, setTargetJobRole] = useState("");
  const [experienceLevel, setExperienceLevel] = useState<ExperienceLevel | "">("");
  const [industry, setIndustry] = useState("");

  const profile = profileQuery.data;
  const totalSteps = 1 + tutorialSteps.length;
  const currentTutorial = useMemo(() => tutorialSteps[step - 1], [step]);
  const TutorialIcon = currentTutorial?.icon;

  useEffect(() => {
    if (!loading && !isAuthenticated) navigate("/");
  }, [isAuthenticated, loading, navigate]);

  useEffect(() => {
    if (!profile) return;
    setTargetJobRole(profile.targetJobRole ?? "");
    setExperienceLevel((profile.experienceLevel as ExperienceLevel) || "");
    setIndustry(profile.industry ?? "");
    if (profile.profileCompleted && profile.onboardingTutorialCompleted) {
      navigate("/dashboard");
    } else if (profile.profileCompleted && step === 0) {
      setStep(1);
    }
  }, [profile, navigate, step]);

  const handleProfileSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!experienceLevel) {
      toast.error("Choose your experience level to continue.");
      return;
    }
    try {
      await completeProfile.mutateAsync({ targetJobRole, experienceLevel, industry });
      await profileQuery.refetch();
      setStep(1);
      toast.success("Profile saved. Let’s take a quick tour of Hirix.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "We could not save your profile.");
    }
  };

  const finishTutorial = async () => {
    try {
      await completeTutorial.mutateAsync();
      await Promise.all([profileQuery.refetch(), utils.auth.me.invalidate()]);
      toast.success("You’re ready to make your next move with Hirix.");
      navigate("/dashboard");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "We could not save your tutorial progress.");
    }
  };

  if (loading || !isAuthenticated) return null;
  if (profileQuery.isLoading) return <div className="flex min-h-screen items-center justify-center text-muted-foreground">Loading your onboarding...</div>;
  if (profileQuery.isError || !profile) {
    return (
      <DashboardLayout>
        <Card className="mx-auto max-w-xl border-destructive/30">
          <CardHeader><CardTitle>We could not start onboarding</CardTitle><CardDescription>Retry to load your profile before continuing.</CardDescription></CardHeader>
          <CardContent><Button onClick={() => profileQuery.refetch()} disabled={profileQuery.isFetching}>Retry</Button></CardContent>
        </Card>
      </DashboardLayout>
    );
  }

  const progressValue = Math.round(((step + 1) / totalSteps) * 100);

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-4xl space-y-8">
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex items-center gap-2 rounded-full bg-accent/10 px-3 py-1 text-sm font-medium text-accent">
              <Sparkles className="h-4 w-4" /> Your Hirix launch path
            </div>
            <span className="text-sm font-medium text-muted-foreground">Step {step + 1} of {totalSteps}</span>
          </div>
          <div className="space-y-2">
            <Progress value={progressValue} aria-label={`Onboarding progress: ${progressValue}%`} />
            <p className="text-xs text-muted-foreground">A few focused steps to personalize your workspace and see what to do next.</p>
          </div>
        </div>

        {step === 0 ? (
          <div className="grid gap-8 lg:grid-cols-[0.85fr_1.15fr] lg:items-start">
            <div className="space-y-4 pt-2">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent/10 text-accent"><Target className="h-6 w-6" /></div>
              <h1 className="text-3xl font-bold tracking-tight md:text-4xl">Make Hirix work for your next move</h1>
              <p className="text-lg text-muted-foreground">Tell us what you are targeting so every recommendation stays focused on the role and industry you care about.</p>
              <div className="space-y-3 rounded-xl border border-border/50 bg-muted/30 p-4 text-sm text-muted-foreground">
                <div className="flex gap-3"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-accent" /><span>You can update these details later from Profile Settings.</span></div>
                <div className="flex gap-3"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-accent" /><span>Your answers personalize resume, interview, and LinkedIn guidance.</span></div>
              </div>
            </div>
            <Card className="border-accent/20 shadow-sm">
              <CardHeader><CardTitle>Career profile</CardTitle><CardDescription>Start with the context Hirix needs to coach you well.</CardDescription></CardHeader>
              <CardContent>
                <form className="space-y-6" onSubmit={handleProfileSubmit}>
                  <div className="space-y-2"><Label htmlFor="target-job-role"><Target className="mr-2 inline h-4 w-4" />Target job role</Label><Input id="target-job-role" required minLength={2} value={targetJobRole} onChange={(event) => setTargetJobRole(event.target.value)} placeholder="e.g. Product Marketing Manager" /></div>
                  <div className="space-y-2"><Label htmlFor="experience-level"><BriefcaseBusiness className="mr-2 inline h-4 w-4" />Experience level</Label><select id="experience-level" required value={experienceLevel} onChange={(event) => setExperienceLevel(event.target.value as ExperienceLevel)} className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground shadow-sm outline-none focus:ring-2 focus:ring-ring"><option value="">Select your level</option>{experienceOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select></div>
                  <div className="space-y-2"><Label htmlFor="industry">Target industry</Label><Input id="industry" required minLength={2} value={industry} onChange={(event) => setIndustry(event.target.value)} placeholder="e.g. Technology, healthcare, finance" /></div>
                  <Button type="submit" className="w-full gap-2" disabled={completeProfile.isPending}>{completeProfile.isPending ? "Saving your profile..." : "Save and start the tour"}<ArrowRight className="h-4 w-4" /></Button>
                </form>
              </CardContent>
            </Card>
          </div>
        ) : currentTutorial ? (
          <Card className="overflow-hidden border-accent/20 shadow-sm">
            <div className="grid lg:grid-cols-[0.85fr_1.15fr]">
              <div className="flex min-h-[360px] flex-col justify-between bg-gradient-to-br from-accent/15 via-accent/5 to-transparent p-8 md:p-10">
                <div><div className="mb-8 flex h-16 w-16 items-center justify-center rounded-2xl bg-background shadow-sm">{TutorialIcon ? <TutorialIcon className="h-8 w-8 text-accent" /> : null}</div><p className="text-sm font-semibold uppercase tracking-[0.18em] text-accent">{currentTutorial.eyebrow}</p><h1 className="mt-4 text-3xl font-bold tracking-tight md:text-4xl">{currentTutorial.title}</h1></div>
                <p className="text-sm text-muted-foreground">Explore this tool after the tour whenever you are ready.</p>
              </div>
              <div className="flex flex-col justify-between p-8 md:p-10">
                <div className="space-y-6"><p className="text-lg leading-8 text-muted-foreground">{currentTutorial.description}</p><div className="space-y-4">{currentTutorial.points.map((point) => <div key={point} className="flex gap-3"><CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-accent" /><span className="font-medium">{point}</span></div>)}</div></div>
                <div className="mt-10 flex flex-wrap items-center justify-between gap-3"><Button variant="ghost" className="gap-2" onClick={() => setStep((current) => Math.max(1, current - 1))} disabled={step === 1}><ArrowLeft className="h-4 w-4" />Back</Button><div className="flex items-center gap-2"><Button variant="ghost" onClick={finishTutorial} disabled={completeTutorial.isPending}>Skip tour</Button><Button className="gap-2" onClick={step === tutorialSteps.length ? finishTutorial : () => setStep((current) => current + 1)} disabled={completeTutorial.isPending}>{step === tutorialSteps.length ? "Finish tour" : "Next"}{step === tutorialSteps.length ? <CheckCircle2 className="h-4 w-4" /> : <ArrowRight className="h-4 w-4" />}</Button></div></div>
              </div>
            </div>
          </Card>
        ) : null}
      </div>
    </DashboardLayout>
  );
}
