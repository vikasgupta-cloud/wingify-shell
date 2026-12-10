// @summary Wingz › What Wingz has learned, Autonomy and Activity — what Wingz remembers, may do alone, and did.

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ACTIVITY, AUTONOMY, LEARNINGS, personName, type AutonomyRule } from "@/data/aiFirst";
import { useAiFirstStore } from "@/store/aiFirst";
import { AiPage, PlainCard, SectionTitle } from "@/components/ai-first/parts";

export function LearnedPage() {
  const removed = useAiFirstStore((s) => s.removedLearnings);
  const remove = useAiFirstStore((s) => s.removeLearning);
  const added = useAiFirstStore((s) => s.addedLearnings);
  const items = [...added, ...LEARNINGS].filter((l) => !removed.includes(l.id));
  return (
    <AiPage
      title="What Wingz has learned"
      subtitle="Corrections, rules and test learnings Wingz uses in every answer. Kept until removed; reviewed at each quarterly goal review. Admins and owners can remove them."
    >
      <PlainCard>
        <div className="divide-y divide-border">
          {items.map((l) => (
            <div key={l.id} className="flex flex-wrap items-start justify-between gap-4 py-4">
              <div className="space-y-1">
                <p className="text-sm font-medium text-foreground">{l.text}</p>
                <p className="text-xs text-muted-foreground">
                  {l.source} · {l.scope} · added {l.added} by {personName(l.by)}
                </p>
              </div>
              <div className="flex items-center gap-2">
                {l.early && (
                  <Badge tone="amber" size="sm">
                    Early · from one test
                  </Badge>
                )}
                <Button size="sm" variant="ghost" onClick={() => remove(l.id)}>
                  Remove
                </Button>
              </div>
            </div>
          ))}
          {items.length === 0 && <p className="py-4 text-sm text-muted-foreground">Nothing learned yet.</p>}
        </div>
      </PlainCard>
    </AiPage>
  );
}

const LEVELS: AutonomyRule["level"][] = ["Suggest only", "Act with approval", "Act and tell me"];

export function AutonomyPage() {
  const overrides = useAiFirstStore((s) => s.autonomy);
  const set = useAiFirstStore((s) => s.setAutonomy);
  return (
    <AiPage
      title="Autonomy"
      subtitle="What Wingz may do on its own, per action type. Admins and owners change this. If an action Wingz took hurts a guardrail, Wingz stops it and pauses that autonomy."
    >
      <PlainCard>
        <div className="divide-y divide-border">
          {AUTONOMY.map((r) => (
            <div key={r.id} className="flex flex-wrap items-center justify-between gap-4 py-4">
              <div className="space-y-1">
                <p className="text-sm font-medium text-foreground">{r.action}</p>
                <p className="text-xs text-muted-foreground">{r.limit}</p>
                {r.note && <p className="text-xs text-muted-foreground">{r.note}</p>}
              </div>
              <Select value={overrides[r.id] ?? r.level} onValueChange={(v) => set(r.id, v as AutonomyRule["level"])}>
                <SelectTrigger className="w-52">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {LEVELS.map((l) => (
                    <SelectItem key={l} value={l}>
                      {l}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          ))}
        </div>
      </PlainCard>
      <p className="text-xs text-muted-foreground">Actions that can't be undone (emails to customers, deleting data) always ask first and say "Can't undo".</p>
    </AiPage>
  );
}

export function ActivityPage() {
  const undone = useAiFirstStore((s) => s.undone);
  const undo = useAiFirstStore((s) => s.undo);
  const added = useAiFirstStore((s) => s.addedActivity);
  const reset = useAiFirstStore((s) => s.reset);
  return (
    <AiPage
      title="Activity"
      subtitle="Everything Wingz did, and what people did through AI assistants. Reversible actions can be undone for 30 days."
      actions={
        <Button size="sm" variant="ghost" onClick={reset}>
          Reset prototype demo
        </Button>
      }
    >
      <PlainCard>
        <SectionTitle>This month</SectionTitle>
        <div className="divide-y divide-border">
          {[...added, ...ACTIVITY].map((a) => (
            <div key={a.id} className="flex flex-wrap items-center justify-between gap-4 py-4">
              <div className="space-y-1">
                <p className="text-sm text-foreground">{a.text}</p>
                <p className="text-xs text-muted-foreground">
                  {a.when} · {personName(a.who)}
                  {a.via ? ` via ${a.via}` : ""}
                </p>
              </div>
              {a.undo &&
                (undone.includes(a.id) ? (
                  <Badge tone="neutral">Undone</Badge>
                ) : (
                  <Button size="sm" variant="outline" onClick={() => undo(a.id)}>
                    Undo
                  </Button>
                ))}
            </div>
          ))}
        </div>
      </PlainCard>
    </AiPage>
  );
}
