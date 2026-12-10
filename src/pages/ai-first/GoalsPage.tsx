// @summary Home › Goals — the quarter's goal, guardrail, owners and measured vs estimated progress.

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CASES, GOAL, personName } from "@/data/aiFirst";
import { useAiFirstStore } from "@/store/aiFirst";
import { caseStatus } from "@/components/ai-first/caseState";
import { AiPage, CaseLink, CaseStatusBadge, EvidenceFooter, PlainCard, SectionTitle } from "@/components/ai-first/parts";

export default function GoalsPage() {
  const fixStage = useAiFirstStore((s) => s.fixStage);
  const testStage = useAiFirstStore((s) => s.testStage);
  const pct = Math.round(((GOAL.current - GOAL.from) / (GOAL.target - GOAL.from)) * 100);
  return (
    <AiPage title="Goals" subtitle="Wingz ranks every finding by how much it moves these goals." actions={<Button size="sm">New goal</Button>}>
      <PlainCard>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs text-muted-foreground">This quarter · acme.com</p>
            <p className="text-xl font-semibold text-foreground">
              {GOAL.title}: {GOAL.from}% → {GOAL.target}% by {GOAL.by}
            </p>
            <p className="text-sm text-muted-foreground">
              Owner {personName(GOAL.owner)} · Second approver {personName(GOAL.secondApprover)} · Guardrail: {GOAL.guardrail}
            </p>
          </div>
          <Button size="sm" variant="outline">
            Edit goal
          </Button>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
          <div className="h-full rounded-full bg-foreground" style={{ width: `${pct}%` }} />
        </div>
        <p className="text-sm text-foreground">
          Now {GOAL.current}% · {pct}% of the way
        </p>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-1">
            <Badge tone="green" size="sm">
              Measured
            </Badge>
            <p className="text-sm text-foreground">{GOAL.measuredLift} from A/B tests (inline coupon validation)</p>
          </div>
          <div className="space-y-1">
            <Badge tone="neutral" size="sm">
              Estimated
            </Badge>
            <p className="text-sm text-foreground">{GOAL.estimatedLift} from fixes shipped outside tests (coupon fix 4.12.1). Shown as a range; never added to measured.</p>
          </div>
        </div>
        <EvidenceFooter evidence={{ kind: "Measured", sources: ["Analytics", "A/B tests"], confidence: "high", asOf: "9 Dec, 9:00 AM" }} />
      </PlainCard>

      <div className="space-y-3">
        <SectionTitle>Cases working on this goal</SectionTitle>
        {CASES.map((c) => (
          <PlainCard key={c.id}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <CaseLink id={c.id} />
                <span className="text-sm text-foreground">{c.title}</span>
              </div>
              <CaseStatusBadge status={caseStatus(c, fixStage[c.id], testStage[c.id])} />
            </div>
          </PlainCard>
        ))}
      </div>
    </AiPage>
  );
}
