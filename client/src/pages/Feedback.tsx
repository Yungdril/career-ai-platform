import { useState } from "react";
import { MessageSquare } from "lucide-react";
import { toast } from "sonner";
import DashboardLayout from "@/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { trpc } from "@/lib/trpc";

const feedbackTypes = [
  { value: "general", label: "General feedback" },
  { value: "resume", label: "Resume Analyzer" },
  { value: "interview", label: "Interview Preparation" },
  { value: "linkedin", label: "LinkedIn Optimizer" },
  { value: "bug", label: "Report a bug" },
] as const;

export default function Feedback() {
  const submitFeedback = trpc.feedback.submit.useMutation();
  const [type, setType] = useState<(typeof feedbackTypes)[number]["value"]>("general");
  const [message, setMessage] = useState("");
  const [rating, setRating] = useState("");

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    try {
      await submitFeedback.mutateAsync({ type, message, rating: rating ? Number(rating) : undefined });
      setMessage("");
      setRating("");
      toast.success("Thanks — your feedback was sent to the Hirix team.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "We could not send your feedback.");
    }
  };

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-2xl space-y-8">
        <div className="space-y-2"><div className="flex items-center gap-3"><MessageSquare className="h-7 w-7 text-accent" /><h1 className="text-3xl font-bold tracking-tight">Share feedback</h1></div><p className="text-lg text-muted-foreground">Help us make Hirix more useful for your career journey.</p></div>
        <Card>
          <CardHeader><CardTitle>What would you like us to know?</CardTitle><CardDescription>Be specific about what worked, what did not, or what you would like to see next.</CardDescription></CardHeader>
          <CardContent>
            <form className="space-y-6" onSubmit={handleSubmit}>
              <div className="space-y-2"><Label htmlFor="feedback-type">Area</Label><select id="feedback-type" value={type} onChange={(event) => setType(event.target.value as typeof type)} className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground shadow-sm outline-none focus:ring-2 focus:ring-ring">{feedbackTypes.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select></div>
              <div className="space-y-2"><Label htmlFor="feedback-rating">Rating (optional)</Label><select id="feedback-rating" value={rating} onChange={(event) => setRating(event.target.value)} className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground shadow-sm outline-none focus:ring-2 focus:ring-ring"><option value="">No rating</option>{[1, 2, 3, 4, 5].map((value) => <option key={value} value={value}>{value} / 5</option>)}</select></div>
              <div className="space-y-2"><Label htmlFor="feedback-message">Feedback</Label><Textarea id="feedback-message" required minLength={10} maxLength={5000} value={message} onChange={(event) => setMessage(event.target.value)} placeholder="Tell us what happened or what would make Hirix better..." className="min-h-36" /><p className="text-xs text-muted-foreground">{message.length} / 5000</p></div>
              <Button type="submit" className="w-full" disabled={submitFeedback.isPending}>{submitFeedback.isPending ? "Sending feedback..." : "Send feedback"}</Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
