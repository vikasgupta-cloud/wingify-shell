// @summary Home › Approvals — everything waiting for the goal owner or second approver, from any channel.

import { Link } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { APPROVALS, personName, SIZE_TEST, type Approval } from "@/data/aiFirst";
import { useGoal } from "@/components/ai-first/useGoal";
import { useAiFirstStore } from "@/store/aiFirst";
import { AiPage, CaseLink, PlainCard, SectionTitle, WingzCard } from "@/components/ai-first/parts";

const RISK_TONE = { Low: "green", Medium: "amber", High: "cherry" } as const;

export default function ApprovalsPage() {
  const decisions = useAiFirstStore((s) => s.approvals);
  const decideStatic = useAiFirstStore((s) => s.decideApproval);
  const testStage = useAiFirstStore((s) => s.testStage[SIZE_TEST.caseId]);
  const setTestStage = useAiFirstStore((s) => s.setTestStage);
  const log = useAiFirstStore((s) => s.log);
  const setProfile = useAiFirstStore((s) => s.setProfile);
  const GOAL = useGoal();
  const launch: Approval = { id: "launch-151", title: `Launch: ${SIZE_TEST.name}`, askedBy: "meera", changes: "Mobile product pages · 50% · about 11 days", risk: "Low", caseId: SIZE_TEST.caseId, kind: "Test launch", check: "Pre-launch check 6 of 6 pass" };
  const chatgptDraft = useAiFirstStore((s) => s.chatgptDraft);
  const fromChatgpt: Approval = { id: "launch-148", title: "Launch: Search: show close matches", askedBy: "rahul", changes: "All visitors who search · 50% · about 9 days · drafted in ChatGPT", risk: "Low", caseId: "148", kind: "Test launch", check: "Pre-launch check 6 of 6 pass" };
  const all = [...(testStage && testStage !== "draft" ? [launch] : []), ...(chatgptDraft ? [fromChatgpt] : []), ...APPROVALS];
  const decide = (id: string, d: "approved" | "declined") => {
    decideStatic(id, d);
    if (id === "a3" && d === "approved") {
      setProfile("Peak seasons", "Diwali, end-of-season sales, Eid");
      log("Approved Meera's suggestion: added Eid to peak seasons");
    }
    if (id === launch.id) {
      setTestStage(SIZE_TEST.caseId, d === "approved" ? "live" : "draft");
      log(d === "approved" ? `Approved and launched "${SIZE_TEST.name}"` : `Declined "${SIZE_TEST.name}"`);
    }
  };
  const waiting = all.filter((a) => !decisions[a.id]);
  const done = all.filter((a) => decisions[a.id]);

  return (
    <AiPage
      title="Approvals"
      subtitle={`You approve as goal owner. ${personName(GOAL.secondApprover)} is the second approver for site-wide changes. Requests from Slack, email and AI assistants all land here.`}
    >
      <div className="space-y-4">
        <SectionTitle>Waiting for you ({waiting.length})</SectionTitle>
        {waiting.length === 0 && (
          <PlainCard>
            <p className="text-sm text-muted-foreground">Nothing is waiting for your approval.</p>
          </PlainCard>
        )}
        {waiting.map((a) => (
          <WingzCard key={a.id}>
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="neutral">{a.kind}</Badge>
              <Badge tone={RISK_TONE[a.risk]}>{a.risk} risk</Badge>
              {a.check && <span className="text-xs text-muted-foreground">{a.check}</span>}
            </div>
            <p className="text-base font-medium text-foreground">{a.title}</p>
            <p className="text-sm text-muted-foreground">
              Asked by {personName(a.askedBy)} · Changes: {a.changes}
              {a.caseId && (
                <>
                  {" "}
                  · <CaseLink id={a.caseId} />
                </>
              )}
            </p>
            <div className="flex flex-wrap gap-2">
              <Button size="sm" onClick={() => decide(a.id, "approved")}>
                Approve
              </Button>
              {a.caseId && (
                <Button size="sm" variant="outline" asChild>
                  <Link to={a.id === launch.id ? `/web-experiment/review/${a.caseId}` : `/home/cases/${a.caseId}`}>Review</Link>
                </Button>
              )}
              <Button size="sm" variant="ghost" onClick={() => decide(a.id, "declined")}>
                Decline
              </Button>
            </div>
          </WingzCard>
        ))}
      </div>

      {done.length > 0 && (
        <div className="space-y-3">
          <SectionTitle>Decided</SectionTitle>
          {done.map((a) => (
            <PlainCard key={a.id}>
              <div className="flex items-center justify-between gap-4">
                <p className="text-sm text-foreground">{a.title}</p>
                <Badge tone={decisions[a.id] === "approved" ? "green" : "neutral"}>{decisions[a.id] === "approved" ? "Approved" : "Declined"}</Badge>
              </div>
            </PlainCard>
          ))}
        </div>
      )}
    </AiPage>
  );
}
