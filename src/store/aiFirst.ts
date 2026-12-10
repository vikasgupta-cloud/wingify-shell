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
  reset: () => void;
};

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
      reset: () => set(initial),
    }),
    { name: "wingify-ai-first-v2" }
  )
);
