// @summary Client-side state for the AI-first layer: decisions on findings, cases and approvals,
// learnings removed, autonomy levels and the personal start page.

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { AutonomyRule } from "@/data/aiFirst";

export type StartPage = "today" | "dashboard";

type AiFirstState = {
  startPage: StartPage;
  dismissedFindings: Record<string, string>;
  approvals: Record<string, "approved" | "declined">;
  caseDecisions: Record<string, string>;
  removedLearnings: string[];
  autonomy: Record<string, AutonomyRule["level"]>;
  undone: string[];
  setStartPage: (p: StartPage) => void;
  dismissFinding: (id: string, reason: string) => void;
  decideApproval: (id: string, d: "approved" | "declined") => void;
  decideCase: (id: string, text: string) => void;
  removeLearning: (id: string) => void;
  setAutonomy: (id: string, level: AutonomyRule["level"]) => void;
  undo: (id: string) => void;
  reset: () => void;
};

const initial = {
  startPage: "today" as StartPage,
  dismissedFindings: {},
  approvals: {},
  caseDecisions: {},
  removedLearnings: [],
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
      removeLearning: (id) => set((s) => ({ removedLearnings: [...s.removedLearnings, id] })),
      setAutonomy: (id, level) => set((s) => ({ autonomy: { ...s.autonomy, [id]: level } })),
      undo: (id) => set((s) => ({ undone: [...s.undone, id] })),
      reset: () => set(initial),
    }),
    { name: "wingify-ai-first-v1" }
  )
);
