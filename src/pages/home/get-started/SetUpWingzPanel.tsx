/** Get Started → Set up Wingz (new): let Wingz read the site, review what it learned, connect data, set the goal. */

import { useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { CheckCircle2, Sparkles } from "@/components/icons/protoLucide";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { BUSINESS_PROFILE } from "@/data/aiFirst";
import { EvidenceFooter } from "@/components/ai-first/parts";
import { cn } from "@/lib/utils";
import { useAiFirstStore } from "@/store/aiFirst";

type StepId = "read" | "review" | "data" | "goal";
const STEPS: { id: StepId; label: string; duration: string }[] = [
  { id: "read", label: "Let Wingz read your website", duration: "1 min" },
  { id: "review", label: "Review what Wingz learned", duration: "3 min" },
  { id: "data", label: "Connect data you already have", duration: "3 min" },
  { id: "goal", label: "Set your goal for this quarter", duration: "2 min" },
];

function Task({ label, duration, done, open, onOpen, children }: { label: string; duration: string; done: boolean; open: boolean; onOpen: () => void; children: ReactNode }) {
  return (
    <div className={cn("overflow-hidden rounded-md border", open ? "border-transparent bg-highlight-bg" : "border-border bg-background")}>
      <button type="button" onClick={onOpen} className="flex w-full items-center gap-3 px-4 py-3.5 text-left">
        <span className={cn("flex-1 text-sm text-foreground", open && "font-semibold")}>{label}</span>
        {done ? <CheckCircle2 className="size-4 text-success-fg" aria-label="Completed" /> : <span className="text-sm text-muted-foreground">{duration}</span>}
      </button>
      {open && <div className="space-y-4 border-t border-border px-4 py-5">{children}</div>}
    </div>
  );
}

export default function SetUpWingzPanel() {
  const [done, setDone] = useState<Record<StepId, boolean>>({ read: false, review: false, data: false, goal: false });
  const [open, setOpen] = useState<StepId>("read");
  const [scan, setScan] = useState(true);
  const [goal, setGoal] = useState("revenue");
  const setDayOne = useAiFirstStore((s) => s.setDayOne);
  const log = useAiFirstStore((s) => s.log);
  const finish = (id: StepId, next?: StepId) => {
    setDone((d) => ({ ...d, [id]: true }));
    if (next) setOpen(next);
  };
  const allDone = STEPS.every((s) => done[s.id]);

  return (
    <div className="min-w-0 flex-1 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-highlight-bg text-highlight-fg">
            <Sparkles className="size-4" aria-hidden />
          </span>
          <h2 className="text-lg font-semibold text-foreground">Set up Wingz</h2>
          <Badge tone="berry" size="sm">
            New
          </Badge>
        </div>
        <p className="text-sm italic text-muted-foreground">Takes about 9 min</p>
      </div>
      <p className="text-sm text-muted-foreground">Teach Wingz about your business so it can find what to fix first. Everything here can be changed later in Business profile and Goals.</p>

      <Task {...STEPS[0]} done={done.read} open={open === "read"} onOpen={() => setOpen("read")}>
        <div className="flex items-start gap-3">
          <Checkbox id="scan" checked={scan} onCheckedChange={(v) => setScan(v === true)} />
          <div className="space-y-1">
            <Label htmlFor="scan">Let Wingz read the public pages of acme.com</Label>
            <p className="text-sm text-muted-foreground">Wingz reads up to 50 public pages to learn what you sell, who buys and your key pages. It does not log in, fill forms or read customer data. You can turn this off in Settings.</p>
          </div>
        </div>
        <div className="flex justify-end gap-2">
          {!scan && (
            <Button size="sm" variant="ghost" onClick={() => finish("read", "data")}>
              Skip; I'll describe my business
            </Button>
          )}
          <Button size="sm" disabled={!scan} onClick={() => finish("read", "review")}>
            Read acme.com
          </Button>
        </div>
      </Task>

      <Task {...STEPS[1]} done={done.review} open={open === "review"} onOpen={() => setOpen("review")}>
        <p className="text-sm text-foreground">Wingz read 24 public pages of acme.com in about 40 seconds. Check each line; edit anything that is wrong.</p>
        <div className="divide-y divide-border rounded-md bg-background px-4">
          {BUSINESS_PROFILE.slice(0, 7).map((f) => (
            <div key={f.label} className="flex items-center justify-between gap-4 py-2.5">
              <div className="grid flex-1 gap-1 sm:grid-cols-[160px_1fr]">
                <span className="text-sm text-muted-foreground">{f.label}</span>
                <span className="text-sm text-foreground">{f.value}</span>
              </div>
              <Button size="sm" variant="ghost">
                Edit
              </Button>
            </div>
          ))}
        </div>
        <EvidenceFooter evidence={{ kind: "Estimated", sources: ["Your website, 24 pages"], confidence: "medium", asOf: "today" }} />
        <div className="flex justify-end gap-2">
          <Button size="sm" variant="ghost">
            Some of this is wrong
          </Button>
          <Button size="sm" onClick={() => finish("review", "data")}>
            Looks right
          </Button>
        </div>
      </Task>

      <Task {...STEPS[2]} done={done.data} open={open === "data"} onOpen={() => setOpen("data")}>
        <p className="text-sm text-foreground">With your past data, Wingz can find issues today instead of waiting for new visitors. Read-only; disconnect any time.</p>
        <div className="divide-y divide-border rounded-md bg-background px-4">
          {[
            ["Google Analytics 4", "Acme Fashion · Web · 13 months imported", true],
            ["Shopify", "Orders, products and refunds · detected on your site", false],
            ["Segment", "Events and user traits", false],
          ].map(([n, d, c]) => (
            <div key={String(n)} className="flex items-center justify-between gap-4 py-3">
              <div>
                <p className="text-sm font-medium text-foreground">{n}</p>
                <p className="text-xs text-muted-foreground">{d}</p>
              </div>
              {c ? (
                <Badge tone="green">Connected</Badge>
              ) : (
                <Button size="sm" variant="outline">
                  Connect
                </Button>
              )}
            </div>
          ))}
        </div>
        <p className="text-sm text-foreground">From GA4 Wingz now has your baseline: purchase conversion 2.1% over the last 90 days, 1.4% on mobile.</p>
        <EvidenceFooter evidence={{ kind: "Measured", sources: ["Google Analytics 4"], confidence: "high", asOf: "today" }} />
        <div className="flex justify-end gap-2">
          <Button size="sm" variant="ghost" onClick={() => setOpen("goal")}>
            Skip for now
          </Button>
          <Button size="sm" onClick={() => finish("data", "goal")}>
            Continue
          </Button>
        </div>
      </Task>

      <Task {...STEPS[3]} done={done.goal} open={open === "goal"} onOpen={() => setOpen("goal")}>
        <p className="text-sm text-foreground">What matters most this quarter? Wingz ranks every finding by how much it moves this goal.</p>
        <RadioGroup value={goal} onValueChange={setGoal} className="grid gap-3 sm:grid-cols-4">
          {[
            ["revenue", "Grow revenue", "More purchases or bigger orders"],
            ["leads", "Get more leads", "Sign-ups, demo or contact forms"],
            ["engagement", "Increase engagement", "Time on site, return visits"],
            ["custom", "Custom", "Pick any metric"],
          ].map(([v, l, d]) => (
            <label key={v} className="flex cursor-pointer items-start gap-2">
              <RadioGroupItem value={v} />
              <span>
                <span className="block text-sm text-foreground">{l}</span>
                <span className="block text-xs text-muted-foreground">{d}</span>
              </span>
            </label>
          ))}
        </RadioGroup>
        <div className="grid gap-3 sm:grid-cols-4">
          <div className="space-y-1 sm:col-span-1">
            <Label>Metric</Label>
            <Input defaultValue="Purchase conversion rate" />
          </div>
          <div className="space-y-1">
            <Label>Today (last 90 days)</Label>
            <Input defaultValue="2.1%" />
          </div>
          <div className="space-y-1">
            <Label>Target</Label>
            <Input defaultValue="2.3%" />
          </div>
          <div className="space-y-1">
            <Label>By</Label>
            <Input defaultValue="31 Mar 2027" />
          </div>
        </div>
        <div className="space-y-2 rounded-md bg-background p-4">
          <Badge tone="berry" size="sm">
            Wingz suggests
          </Badge>
          <p className="text-sm text-foreground">2.3% is a realistic target: fashion stores of your size reach 2.2–2.6%. Guardrail: average order value should not fall by more than 3%.</p>
          <EvidenceFooter evidence={{ kind: "Estimated", sources: ["GA4", "Industry benchmarks (fashion)"], confidence: "medium", asOf: "today" }} />
        </div>
        <div className="flex justify-end gap-2">
          <Button size="sm" variant="ghost">
            Skip for now
          </Button>
          <Button
            size="sm"
            onClick={() => {
              finish("goal");
              setDayOne(true);
              log("Finished Set up Wingz: website read, GA4 connected, goal saved");
            }}
          >
            Save goal
          </Button>
        </div>
      </Task>

      {allDone && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-transparent bg-highlight-bg px-4 py-4">
          <p className="text-sm text-foreground">Wingz found 4 things on day one. Live findings start after about 5,000 sessions or 500 recordings.</p>
          <Button size="sm" asChild>
            <Link to="/home/today">See what Wingz found</Link>
          </Button>
        </div>
      )}
    </div>
  );
}
