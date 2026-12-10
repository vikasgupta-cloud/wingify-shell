// @summary Home › Goals — the quarter's goal (edit it), more goals, measured vs estimated progress and the cases behind it.

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CASES, PEOPLE, personName } from "@/data/aiFirst";
import { useAiFirstStore, type GoalEdit } from "@/store/aiFirst";
import { caseStatus } from "@/components/ai-first/caseState";
import { useGoal } from "@/components/ai-first/useGoal";
import { AiPage, CaseLink, CaseStatusBadge, EvidenceFooter, PlainCard, SectionTitle, WingzBadge } from "@/components/ai-first/parts";

function GoalDialog({ onOpenChange, initial, title, onSave }: { onOpenChange: (o: boolean) => void; initial: GoalEdit; title: string; onSave: (g: GoalEdit) => void }) {
  const [g, setG] = useState<GoalEdit>(initial);
  const field = (k: keyof GoalEdit, label: string) => (
    <div className="space-y-1">
      <Label>{label}</Label>
      <Input value={String(g[k])} onChange={(e) => setG((x) => ({ ...x, [k]: k === "from" || k === "target" ? Number(e.target.value) || 0 : e.target.value }))} />
    </div>
  );
  const person = (k: "owner" | "secondApprover", label: string) => (
    <div className="space-y-1">
      <Label>{label}</Label>
      <Select value={g[k]} onValueChange={(v) => setG((x) => ({ ...x, [k]: v }))}>
        <SelectTrigger>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {Object.values(PEOPLE).map((p) => (
            <SelectItem key={p.id} value={p.id}>
              {p.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
  return (
    <Dialog open onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>Wingz re-ranks findings and cases against this goal as soon as you save.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="sm:col-span-2">{field("title", "Metric")}</div>
          {field("from", "Today")}
          {field("target", "Target")}
          <div className="sm:col-span-2">{field("by", "By")}</div>
          <div className="sm:col-span-2">{field("guardrail", "Guardrail")}</div>
          {person("owner", "Owner (approves)")}
          {person("secondApprover", "Second approver (site-wide changes)")}
        </div>
        <p className="rounded-md bg-highlight-bg p-3 text-xs text-foreground">Wingz suggests a purchase-conversion target between 2.2% and 2.6%, from GA4 and fashion stores of your size. Goals can be stricter than workspace limits, never looser.</p>
        <DialogFooter>
          <Button size="sm" variant="ghost" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button size="sm" onClick={() => onSave(g)}>
            Save goal
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default function GoalsPage() {
  const fixStage = useAiFirstStore((s) => s.fixStage);
  const testStage = useAiFirstStore((s) => s.testStage);
  const saveGoal = useAiFirstStore((s) => s.saveGoal);
  const extraGoals = useAiFirstStore((s) => s.extraGoals);
  const addGoal = useAiFirstStore((s) => s.addGoal);
  const log = useAiFirstStore((s) => s.log);
  const GOAL = useGoal();
  const [editOpen, setEditOpen] = useState(false);
  const [newOpen, setNewOpen] = useState(false);
  const [saved, setSaved] = useState<string | null>(null);
  const span = GOAL.target - GOAL.from;
  const pct = span > 0 ? Math.max(0, Math.min(100, Math.round(((GOAL.current - GOAL.from) / span) * 100))) : 0;
  const base: GoalEdit = { title: GOAL.title, from: GOAL.from, target: GOAL.target, by: GOAL.by, guardrail: GOAL.guardrail, owner: GOAL.owner, secondApprover: GOAL.secondApprover };

  return (
    <AiPage
      title="Goals"
      subtitle="Wingz ranks every finding by how much it moves these goals."
      actions={
        <Button size="sm" onClick={() => setNewOpen(true)}>
          New goal
        </Button>
      }
    >
      {saved && (
        <PlainCard>
          <Badge tone="green">Goal saved</Badge>
          <p className="text-sm text-foreground">{saved} Findings on Today are re-ranked.</p>
        </PlainCard>
      )}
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
          <Button size="sm" variant="outline" onClick={() => setEditOpen(true)}>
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

      {extraGoals.map((g, i) => (
        <PlainCard key={i}>
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-base font-semibold text-foreground">
              {g.title}: {g.from} → {g.target} by {g.by}
            </p>
            <WingzBadge>Collecting a baseline</WingzBadge>
          </div>
          <p className="text-sm text-muted-foreground">
            Owner {personName(g.owner)} · Guardrail: {g.guardrail}
          </p>
        </PlainCard>
      ))}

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

      {editOpen && (
        <GoalDialog
          onOpenChange={setEditOpen}
          title="Edit goal"
          initial={base}
          onSave={(g) => {
            saveGoal(g);
            log(`Edited the goal: ${g.title} ${g.from}% → ${g.target}% by ${g.by}`);
            setSaved(`${g.title}: ${g.from}% → ${g.target}% by ${g.by}.`);
            setEditOpen(false);
          }}
        />
      )}
      {newOpen && (
        <GoalDialog
          onOpenChange={setNewOpen}
          title="New goal"
          initial={{ title: "Average order value (₹)", from: 2400, target: 2600, by: "31 Mar 2027", guardrail: "Purchase conversion must not fall", owner: "meera", secondApprover: "arjun" }}
          onSave={(g) => {
            addGoal(g);
            log(`Added a goal: ${g.title}`);
            setSaved(`New goal added: ${g.title}.`);
            setNewOpen(false);
          }}
        />
      )}
    </AiPage>
  );
}
