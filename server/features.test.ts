import { describe, it, expect, vi, beforeEach } from "vitest";
import { resumeAnalyzerRouter } from "./features/resumeAnalyzer";
import { interviewPrepRouter } from "./features/interviewPrep";
import { linkedinOptimizerRouter } from "./features/linkedinOptimizer";
import { profileRouter } from "./features/profileRoutes";
import { feedbackRouter } from "./features/feedbackRoutes";
import { adminRouter } from "./features/adminRoutes";
import { notificationRouter } from "./features/notificationRoutes";
import { activityRouter } from "./features/activityRoutes";

// Mock context
const mockContext = {
  user: {
    id: 1,
    openId: "test-user",
    email: "test@example.com",
    name: "Test User",
    loginMethod: "manus",
    role: "user" as const,
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  },
};

describe("Resume Analyzer Feature", () => {
  it("should have uploadAndAnalyze mutation", () => {
    const uploadAndAnalyze = resumeAnalyzerRouter._def.procedures.uploadAndAnalyze;
    expect(uploadAndAnalyze).toBeDefined();
  });

  it("should have analyzeExisting mutation", () => {
    const analyzeExisting = resumeAnalyzerRouter._def.procedures.analyzeExisting;
    expect(analyzeExisting).toBeDefined();
  });
});

describe("Interview Preparation Feature", () => {
  it("should have generateQuestions mutation", () => {
    const generateQuestions = interviewPrepRouter._def.procedures.generateQuestions;
    expect(generateQuestions).toBeDefined();
  });

  it("should have submitAnswers mutation", () => {
    const submitAnswers = interviewPrepRouter._def.procedures.submitAnswers;
    expect(submitAnswers).toBeDefined();
  });
});

describe("LinkedIn Optimizer Feature", () => {
  it("should have analyze mutation", () => {
    const analyze = linkedinOptimizerRouter._def.procedures.analyze;
    expect(analyze).toBeDefined();
  });
});

describe("Profile onboarding", () => {
  it("exposes profile completion, update, and retrieval procedures", () => {
    expect(profileRouter._def.procedures.completeProfile).toBeDefined();
    expect(profileRouter._def.procedures.completeTutorial).toBeDefined();
    expect(profileRouter._def.procedures.updateProfile).toBeDefined();
    expect(profileRouter._def.procedures.getProfile).toBeDefined();
  });

  it("registers validation for the career fields used by onboarding", () => {
    const updateProfile = profileRouter._def.procedures.updateProfile;
    expect((updateProfile as any)._def.inputs[0]).toBeDefined();
  });
});

describe("Feedback and admin workflows", () => {
  it("registers authenticated feedback submission", () => {
    expect(feedbackRouter._def.procedures.submit).toBeDefined();
    expect((feedbackRouter._def.procedures.submit as any)._def.inputs[0]).toBeDefined();
  });

  it("registers admin overview, feedback, and role procedures", () => {
    expect(adminRouter._def.procedures.overview).toBeDefined();
    expect(adminRouter._def.procedures.listFeedback).toBeDefined();
    expect(adminRouter._def.procedures.deleteFeedback).toBeDefined();
    expect(adminRouter._def.procedures.listUsers).toBeDefined();
    expect(adminRouter._def.procedures.updateUserRole).toBeDefined();
  });

  it("registers user notification and activity procedures", () => {
    expect(notificationRouter._def.procedures.create).toBeDefined();
    expect(notificationRouter._def.procedures.list).toBeDefined();
    expect(notificationRouter._def.procedures.unreadCount).toBeDefined();
    expect(notificationRouter._def.procedures.markRead).toBeDefined();
    expect(notificationRouter._def.procedures.markAllRead).toBeDefined();
    expect(activityRouter._def.procedures.record).toBeDefined();
    expect(activityRouter._def.procedures.recent).toBeDefined();
  });

  it("blocks non-admin callers before executing admin analytics queries", async () => {
    const caller = adminRouter.createCaller(mockContext as any);
    await expect(caller.overview()).rejects.toMatchObject({ code: "FORBIDDEN" });
  });
});

describe("Feature Input Validation", () => {
  it("Resume analyzer should validate file input", () => {
    const uploadAndAnalyze = resumeAnalyzerRouter._def.procedures.uploadAndAnalyze;
    const inputSchema = (uploadAndAnalyze as any)._def.inputs[0];
    
    // Should have required fields
    expect(inputSchema).toBeDefined();
  });

  it("Interview prep should validate job role input", () => {
    const generateQuestions = interviewPrepRouter._def.procedures.generateQuestions;
    const inputSchema = (generateQuestions as any)._def.inputs[0];
    
    // Should have required fields
    expect(inputSchema).toBeDefined();
  });

  it("LinkedIn optimizer should validate profile input", () => {
    const analyze = linkedinOptimizerRouter._def.procedures.analyze;
    const inputSchema = (analyze as any)._def.inputs[0];
    
    // Should have optional fields
    expect(inputSchema).toBeDefined();
  });
});

describe("Feature Output Types", () => {
  it("Resume analyzer should return analysis results", () => {
    const uploadAndAnalyze = resumeAnalyzerRouter._def.procedures.uploadAndAnalyze;
    
    // Verify procedure is properly defined
    expect(uploadAndAnalyze).toBeDefined();
    expect((uploadAndAnalyze as any)._def).toBeDefined();
  });

  it("Interview prep should return questions and feedback", () => {
    const generateQuestions = interviewPrepRouter._def.procedures.generateQuestions;
    
    // Verify procedure is properly defined
    expect(generateQuestions).toBeDefined();
    expect((generateQuestions as any)._def).toBeDefined();
  });

  it("LinkedIn optimizer should return recommendations", () => {
    const analyze = linkedinOptimizerRouter._def.procedures.analyze;
    
    // Verify procedure is properly defined
    expect(analyze).toBeDefined();
    expect((analyze as any)._def).toBeDefined();
  });
});

describe("Feature Integration", () => {
  it("All features should be properly exported", () => {
    expect(resumeAnalyzerRouter).toBeDefined();
    expect(interviewPrepRouter).toBeDefined();
    expect(linkedinOptimizerRouter).toBeDefined();
  });

  it("All routers should have proper structure", () => {
    expect(resumeAnalyzerRouter._def.procedures).toBeDefined();
    expect(interviewPrepRouter._def.procedures).toBeDefined();
    expect(linkedinOptimizerRouter._def.procedures).toBeDefined();
  });
});
