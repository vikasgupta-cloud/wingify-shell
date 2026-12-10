// @summary Derives a case's live status and extra timeline entries from the AI-first store.

import type { Case, CaseStatus, CaseStep } from "@/data/aiFirst";
import { useAiFirstStore, type FixStage, type TestStage } from "@/store/aiFirst";

export function caseStatus(c: Case, fix?: FixStage, test?: TestStage): CaseStatus {
  if (fix === "sent") return "Fix in progress";
  if (fix === "verified") return "Watching";
  if (fix === "closed") return "Closed";
  if (test === "pending") return "Waiting for approval";
  if (test === "live" || test === "kept") return "Testing";
  if (test === "result") return "Needs a decision";
  if (test === "rolledOut") return "Watching";
  if (test === "closed") return "Closed";
  return c.status;
}

export function extraTimeline(c: Case, fix?: FixStage, test?: TestStage): CaseStep[] {
  const out: CaseStep[] = [];
  if (fix) out.push({ date: "Today, 9:48 AM", text: `Fix task sent to the checkout squad in Slack and email`, who: "priya" });
  if (fix === "verified" || fix === "closed") out.push({ date: "Today, 1:40 PM", text: c.fix?.recovered ?? "Fix verified" });
  if (fix === "closed") out.push({ date: "Today, 1:45 PM", text: "Case closed", who: "priya" });
  if (test && test !== "draft") out.push({ date: "9 Dec", text: "Test sent for approval", who: "meera" });
  if (test === "live" || test === "result" || test === "rolledOut" || test === "kept" || test === "closed") out.push({ date: "10 Dec", text: "Approved and launched to 50% of mobile visitors", who: "priya" });
  if (test === "result" || test === "rolledOut" || test === "closed") out.push({ date: "21 Dec", text: "Test won: purchase conversion +9.8%" });
  if (test === "rolledOut" || test === "closed") out.push({ date: "21 Dec", text: "Rolled out to everyone; watching for 14 days", who: "priya" });
  if (test === "closed") out.push({ date: "4 Jan", text: "No drop during the 14-day watch. Case closed; learning saved" });
  return out;
}

export function useCaseState(c?: Case) {
  const fix = useAiFirstStore((s) => (c ? s.fixStage[c.id] : undefined));
  const test = useAiFirstStore((s) => (c ? s.testStage[c.id] : undefined));
  return { fix, test, status: c ? caseStatus(c, fix, test) : undefined, extra: c ? extraTimeline(c, fix, test) : [] };
}
