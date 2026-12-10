// @summary Client-side state for the AI-first layer: decisions on findings, cases, tests and approvals,
// learnings, autonomy levels, activity and the personal start page. "Demo" actions stand in for time passing.

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { ActivityItem, AutonomyRule, Learning } from "@/data/aiFirst";

export type StartPage = "today" | "dashboard";
/** Bug path (flow 3): fix task sent → fix verified → closed. */
export type FixStage = "sent" | "verified" | "closed";
/** Test path (flows 6 and 8): draft → waiting for approval → live → result → rolled out (watching) → closed. */
export type TestStage = "draft" | "pending" | "live" | "result" | "rolledOut" | "kept" | "closed";

type AiFirstState = {
  startPage: StartPage;
  dismissedFindings: Record<string, string>;
  approvals: Record<string, "approved" | "declined">;
  caseDecisions: Record<string, string>;
  fixStage: Record<string, FixStage>;
  testStage: Record<string, TestStage>;
  comments: Record<string, { who: string; when: string; text: string }[]>;
  removedLearnings: string[];
  addedLearnings: Learning[];
  addedActivity: ActivityItem[];
  autonomy: Record<string, AutonomyRule["level"]>;
  undone: string[];
  /** Flow 1: welcome seen, onboarding finished, live findings not yet ready. */
  welcomed: boolean;
  dayOne: boolean;
  /** Flow 2: answers to Wingz questions, business-profile edits and area owners. */
  answers: Record<string, string>;
  profile: Record<string, string>;
  owners: Record<string, string>;
  /** Flow 12: goal edits and new goals. */
  goal: GoalEdit | null;
  extraGoals: GoalEdit[];
  /** Flow 13: the autonomy suggestion was answered. */
  autonomySuggestion: "open" | "allowed" | "notNow";
  setStartPage: (p: StartPage) => void;
  dismissFinding: (id: string, reason: string) => void;
  decideApproval: (id: string, d: "approved" | "declined") => void;
  decideCase: (id: string, text: string) => void;
  setFixStage: (id: string, stage: FixStage) => void;
  setTestStage: (id: string, stage: TestStage) => void;
  addComment: (caseId: string, text: string) => void;
  removeLearning: (id: string) => void;
  addLearning: (l: Learning) => void;
  log: (text: string, who?: string, undo?: boolean) => void;
  setAutonomy: (id: string, level: AutonomyRule["level"]) => void;
  undo: (id: string) => void;
  setWelcomed: () => void;
  setDayOne: (v: boolean) => void;
  answer: (id: string, value: string) => void;
  setProfile: (label: string, value: string) => void;
  setOwner: (area: string, person: string) => void;
  saveGoal: (g: GoalEdit) => void;
  addGoal: (g: GoalEdit) => void;
  setAutonomySuggestion: (v: "open" | "allowed" | "notNow") => void;
  reset: () => void;
};

export type GoalEdit = { title: string; from: number; target: number; by: string; guardrail: string; owner: string; secondApprover: string };

const initial = {
  startPage: "today" as StartPage,
  dismissedFindings: {},
  approvals: {},
  caseDecisions: {},
  fixStage: {},
  testStage: {},
  comments: {},
  removedLearnings: [],
  addedLearnings: [],
  addedActivity: [],
  autonomy: {},
  undone: [],
  welcomed: false,
  dayOne: false,
  answers: {},
  profile: {},
  owners: {},
  goal: null as GoalEdit | null,
  extraGoals: [] as GoalEdit[],
  autonomySuggestion: "open" as "open" | "allowed" | "notNow",
};

export const useAiFirstStore = create<AiFirstState>()(
  persist(
    (set) => ({
      ...initial,
      setStartPage: (startPage) => set({ startPage }),
      dismissFinding: (id, reason) => set((s) => ({ dismissedFindings: { ...s.dismissedFindings, [id]: reason } })),
      decideApproval: (id, d) => set((s) => ({ approvals: { ...s.approvals, [id]: d } })),
      decideCase: (id, text) => set((s) => ({ caseDecisions: { ...s.caseDecisions, [id]: text } })),
      setFixStage: (id, stage) => set((s) => ({ fixStage: { ...s.fixStage, [id]: stage } })),
      setTestStage: (id, stage) => set((s) => ({ testStage: { ...s.testStage, [id]: stage } })),
      addComment: (caseId, text) =>
        set((s) => ({ comments: { ...s.comments, [caseId]: [...(s.comments[caseId] ?? []), { who: "priya", when: "Just now", text }] } })),
      removeLearning: (id) => set((s) => ({ removedLearnings: [...s.removedLearnings, id] })),
      addLearning: (l) => set((s) => ({ addedLearnings: [...s.addedLearnings.filter((x) => x.id !== l.id), l] })),
      log: (text, who = "priya", undo = false) =>
        set((s) => ({ addedActivity: [{ id: `log-${Date.now()}`, when: "Just now", who, text, undo }, ...s.addedActivity] })),
      setAutonomy: (id, level) => set((s) => ({ autonomy: { ...s.autonomy, [id]: level } })),
      undo: (id) => set((s) => ({ undone: [...s.undone, id] })),
      setWelcomed: () => set({ welcomed: true }),
      setDayOne: (dayOne) => set({ dayOne }),
      answer: (id, value) => set((s) => ({ answers: { ...s.answers, [id]: value } })),
      setProfile: (label, value) => set((s) => ({ profile: { ...s.profile, [label]: value } })),
      setOwner: (area, person) => set((s) => ({ owners: { ...s.owners, [area]: person } })),
      saveGoal: (goal) => set({ goal }),
      addGoal: (g) => set((s) => ({ extraGoals: [...s.extraGoals, g] })),
      setAutonomySuggestion: (autonomySuggestion) => set({ autonomySuggestion }),
      reset: () => set(initial),
    }),
    { name: "wingify-ai-first-v3" }
  )
);

