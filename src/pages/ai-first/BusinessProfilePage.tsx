// @summary Home › Business profile — what Wingz knows about the business, area owners and what it still needs.
// Admins and owners edit directly; members' suggestions go to Approvals.

import { useState } from "react";
import { Link } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { BUSINESS_PROFILE, PEOPLE } from "@/data/aiFirst";
import { useAiFirstStore } from "@/store/aiFirst";
import { useGoal } from "@/components/ai-first/useGoal";
import { AiPage, PlainCard, SectionTitle, WingzBadge, WingzCard } from "@/components/ai-first/parts";

const AREAS: [string, string][] = [
  ["Checkout", "priya"],
  ["Product pages", "meera"],
  ["Search", "rahul"],
  ["Home and sale pages", "meera"],
];

const TO_LEARN = [
  { label: "Main competitors", placeholder: "e.g. Zara India, Nykaa Fashion" },
  { label: "Key pages for UAE", placeholder: "e.g. Cart and checkout" },
];

export default function BusinessProfilePage() {
  const overrides = useAiFirstStore((s) => s.profile);
  const setProfile = useAiFirstStore((s) => s.setProfile);
  const owners = useAiFirstStore((s) => s.owners);
  const setOwner = useAiFirstStore((s) => s.setOwner);
  const log = useAiFirstStore((s) => s.log);
  const GOAL = useGoal();
  const [editing, setEditing] = useState<{ label: string; value: string } | null>(null);
  const [learnOpen, setLearnOpen] = useState(false);
  const [learnValues, setLearnValues] = useState<Record<string, string>>({});

  const facts = [...BUSINESS_PROFILE.map((f) => ({ ...f, value: overrides[f.label] ?? f.value, edited: overrides[f.label] !== undefined })), ...TO_LEARN.filter((t) => overrides[t.label]).map((t) => ({ label: t.label, value: overrides[t.label], source: "You", edited: true }))];
  const missing = TO_LEARN.filter((t) => !overrides[t.label]);
  const known = 8 + (2 - missing.length);

  return (
    <AiPage title="Business profile" subtitle={`Wingz knows ${known} of 10 things it needs. You're an admin, so edits apply straight away; members' suggestions go to Approvals.`}>
      {missing.length > 0 && (
        <WingzCard>
          <WingzBadge>Still to learn ({missing.length})</WingzBadge>
          <p className="text-sm text-foreground">{missing.map((m) => m.label).join(" · ")}</p>
          <div className="flex gap-2">
            <Button size="sm" onClick={() => setLearnOpen(true)}>
              Answer now
            </Button>
            <Button size="sm" variant="ghost">
              Not now
            </Button>
          </div>
        </WingzCard>
      )}
      <PlainCard>
        <SectionTitle>What Wingz knows</SectionTitle>
        <div className="divide-y divide-border">
          {facts.map((f) => (
            <div key={f.label} className="flex flex-wrap items-center justify-between gap-4 py-3">
              <div className="grid flex-1 gap-1 sm:grid-cols-[180px_1fr]">
                <span className="text-sm text-muted-foreground">{f.label}</span>
                <span className="text-sm text-foreground">{f.value}</span>
              </div>
              <div className="flex items-center gap-3">
                <Badge tone={f.edited ? "green" : "neutral"} size="sm">
                  {f.edited ? "Edited by you" : `From ${f.source}`}
                </Badge>
                <Button size="sm" variant="ghost" onClick={() => setEditing({ label: f.label, value: f.value })}>
                  Edit
                </Button>
              </div>
            </div>
          ))}
        </div>
      </PlainCard>
      <PlainCard>
        <SectionTitle>Owners by area</SectionTitle>
        <p className="text-sm text-muted-foreground">Wingz assigns new cases to the owner of the area and sends them their alerts.</p>
        <div className="divide-y divide-border">
          {AREAS.map(([area, def]) => (
            <div key={area} className="flex flex-wrap items-center justify-between gap-4 py-3">
              <span className="text-sm text-foreground">{area}</span>
              <Select
                value={owners[area] ?? def}
                onValueChange={(v) => {
                  setOwner(area, v);
                  log(`Made ${PEOPLE[v]?.name} the owner of ${area}`);
                }}
              >
                <SelectTrigger className="w-56">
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
          ))}
        </div>
      </PlainCard>
      <PlainCard>
        <SectionTitle
          action={
            <Button size="sm" variant="link" asChild>
              <Link to="/home/goals">Open Goals</Link>
            </Button>
          }
        >
          Goal this quarter
        </SectionTitle>
        <p className="text-sm text-foreground">
          {GOAL.title} {GOAL.from}% → {GOAL.target}% by {GOAL.by}. Goals are managed on the Goals page.
        </p>
      </PlainCard>

      <Dialog open={!!editing} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Edit {editing?.label.toLowerCase()}</DialogTitle>
            <DialogDescription>Wingz uses this in every finding and answer from now on.</DialogDescription>
          </DialogHeader>
          <Input value={editing?.value ?? ""} onChange={(e) => setEditing((x) => (x ? { ...x, value: e.target.value } : x))} />
          <DialogFooter>
            <Button size="sm" variant="ghost" onClick={() => setEditing(null)}>
              Cancel
            </Button>
            <Button
              size="sm"
              onClick={() => {
                if (editing) {
                  setProfile(editing.label, editing.value);
                  log(`Edited business profile: ${editing.label}`);
                }
                setEditing(null);
              }}
            >
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={learnOpen} onOpenChange={setLearnOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Help Wingz learn</DialogTitle>
            <DialogDescription>Answer what you know; skip the rest.</DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            {missing.map((m) => (
              <div key={m.label} className="space-y-1">
                <Label>{m.label}</Label>
                <Input placeholder={m.placeholder} value={learnValues[m.label] ?? ""} onChange={(e) => setLearnValues((v) => ({ ...v, [m.label]: e.target.value }))} />
              </div>
            ))}
          </div>
          <DialogFooter>
            <Button
              size="sm"
              onClick={() => {
                Object.entries(learnValues).forEach(([k, v]) => v.trim() && setProfile(k, v.trim()));
                setLearnOpen(false);
              }}
            >
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AiPage>
  );
}
