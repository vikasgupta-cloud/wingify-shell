// @summary Web Experimentation › Review test (flow 6) and › Test result (flow 8) for the test Wingz drafted from a case.

import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { GOAL, personName, SIZE_TEST } from "@/data/aiFirst";
import { useAiFirstStore } from "@/store/aiFirst";
import { AiPage, CaseLink, EvidenceFooter, PersonChip, PlainCard, SectionTitle, WingzBadge, WingzCard } from "@/components/ai-first/parts";

const T = SIZE_TEST;

export function TestReviewPage() {
  const stage = useAiFirstStore((s) => s.testStage[T.caseId] ?? "draft");
  const setStage = useAiFirstStore((s) => s.setTestStage);
  const log = useAiFirstStore((s) => s.log);
  const isDraft = stage === "draft";
  const isLive = stage === "live" || stage === "kept";

  return (
    <AiPage
      title={T.name}
      subtitle={
        <span className="inline-flex flex-wrap items-center gap-3">
          <Link to="/web-experiment" className="hover:underline">
            Web Experimentation
          </Link>
          <span>›</span>
          <span>{isDraft ? "Review test" : "Test"}</span>
          <span>·</span>
          <CaseLink id={T.caseId} />
        </span>
      }
      actions={
        isDraft ? (
          <>
            <Button size="sm" variant="ghost" asChild>
              <Link to={`/home/cases/${T.caseId}`}>Back to case</Link>
            </Button>
            <Button size="sm" variant="outline">
              Save draft
            </Button>
            <Button
              size="sm"
              onClick={() => {
                setStage(T.caseId, "pending");
                log(`Sent "${T.name}" for approval to ${personName(GOAL.owner)}`, "meera");
              }}
            >
              Send for approval
            </Button>
          </>
        ) : stage === "pending" ? (
          <Badge tone="berry">Waiting for {personName(GOAL.owner)}'s approval</Badge>
        ) : isLive ? (
          <>
            <Badge tone="ocean">Live · day 1 of about 11</Badge>
            <Button size="sm" variant="destructive">
              Stop test
            </Button>
          </>
        ) : (
          <Button size="sm" asChild>
            <Link to={`/web-experiment/result/${T.caseId}`}>See result</Link>
          </Button>
        )
      }
    >
      {isDraft && (
        <div className="flex flex-wrap items-center gap-2">
          <WingzBadge>Drafted by Wingz from Case #{T.caseId}</WingzBadge>
          <span className="text-sm text-muted-foreground">Viewing as Meera K. (case owner). Change anything, then send for approval. Nothing goes live until the goal owner approves.</span>
        </div>
      )}
      {stage === "pending" && (
        <WingzCard>
          <p className="text-sm text-foreground">Sent to {personName(GOAL.owner)} in Approvals, Slack and email. You'll hear back here.</p>
          <Button size="sm" className="w-fit" asChild>
            <Link to="/home/approvals">Open Approvals as {personName(GOAL.owner)}</Link>
          </Button>
        </WingzCard>
      )}
      <div className="grid gap-8 lg:grid-cols-[1fr_340px]">
        <div className="space-y-6">
          <PlainCard>
            <SectionTitle action={isDraft && <Button size="sm" variant="ghost">Edit</Button>}>Hypothesis</SectionTitle>
            <p className="text-sm text-foreground">{T.hypothesis}</p>
          </PlainCard>
          <PlainCard>
            <SectionTitle action={isDraft && <Button size="sm" variant="ghost">Open in visual editor</Button>}>Variations</SectionTitle>
            <div className="grid gap-4 md:grid-cols-2">
              {[
                ["Control · 50%", T.control],
                ["Variation B · 50%", T.variation],
              ].map(([h, d]) => (
                <div key={h} className="space-y-2">
                  <p className="text-xs font-medium text-muted-foreground">{h}</p>
                  <div className="flex h-40 items-center justify-center rounded-md border border-dashed border-border bg-muted/40 text-xs text-muted-foreground">Mobile product page preview</div>
                  <p className="text-xs text-muted-foreground">{d}</p>
                </div>
              ))}
            </div>
          </PlainCard>
          <PlainCard>
            <SectionTitle>Audience, goals and traffic</SectionTitle>
            <div className="divide-y divide-border">
              {T.rows.map(([k, v]) => (
                <div key={k} className="grid gap-2 py-3 sm:grid-cols-[180px_1fr_auto] sm:items-center">
                  <span className="text-sm text-muted-foreground">{k}</span>
                  <span className="text-sm text-foreground">{v}</span>
                  {isDraft && (
                    <Button size="sm" variant="ghost">
                      Edit
                    </Button>
                  )}
                </div>
              ))}
            </div>
          </PlainCard>
        </div>
        <aside className="space-y-4">
          <WingzCard>
            <WingzBadge>Pre-launch check by Wingz</WingzBadge>
            <ul className="space-y-2">
              {T.checks.map((ch) => (
                <li key={ch} className="flex items-start gap-2 text-sm text-foreground">
                  <Badge tone="green" size="sm" className="mt-0.5 shrink-0">
                    Pass
                  </Badge>
                  {ch}
                </li>
              ))}
            </ul>
            <p className="text-xs text-muted-foreground">6 of 6 pass · checked just now</p>
          </WingzCard>
          <PlainCard>
            <SectionTitle>Who approves</SectionTitle>
            <PersonChip id={GOAL.owner} withRole />
            <p className="text-xs text-muted-foreground">Goal owner. {personName(GOAL.secondApprover)} is asked only for site-wide changes.</p>
          </PlainCard>
          <PlainCard>
            <SectionTitle>Who is notified</SectionTitle>
            <PersonChip id="meera" />
            <PersonChip id="kabir" />
          </PlainCard>
        </aside>
      </div>
    </AiPage>
  );
}

export function TestResultPage() {
  const navigate = useNavigate();
  const stage = useAiFirstStore((s) => s.testStage[T.caseId] ?? "draft");
  const setStage = useAiFirstStore((s) => s.setTestStage);
  const log = useAiFirstStore((s) => s.log);
  const [open, setOpen] = useState(false);
  const [scope, setScope] = useState("everyone");
  const R = T.result;
  const resultReady = stage === "result" || stage === "rolledOut" || stage === "closed" || stage === "kept";

  if (!resultReady)
    return (
      <AiPage title={T.name} subtitle="No result yet">
        <PlainCard>
          <p className="text-sm text-muted-foreground">This test has no result yet. It needs about 11 days at current traffic.</p>
          <Button size="sm" variant="outline" className="w-fit" asChild>
            <Link to={`/web-experiment/review/${T.caseId}`}>Open test</Link>
          </Button>
        </PlainCard>
      </AiPage>
    );

  return (
    <AiPage
      title={T.name}
      subtitle={
        <span className="inline-flex flex-wrap items-center gap-3">
          <Link to="/web-experiment" className="hover:underline">
            Web Experimentation
          </Link>
          <span>›</span>
          <span>Results</span>
          <span>·</span>
          <CaseLink id={T.caseId} />
        </span>
      }
    >
      {stage === "result" ? (
        <WingzCard>
          <div className="flex flex-wrap items-center gap-2">
            <WingzBadge>Wingz · result</WingzBadge>
            <Badge tone="green">Confident</Badge>
          </div>
          <p className="text-lg font-medium text-foreground">{R.headline}</p>
          <p className="text-sm text-muted-foreground">{R.body}</p>
          <EvidenceFooter evidence={R.evidence} />
          <div className="flex flex-wrap gap-2">
            <Button size="sm" onClick={() => setOpen(true)}>
              Roll out
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => {
                setStage(T.caseId, "kept");
                log(`Kept "${T.name}" running`);
              }}
            >
              Keep running
            </Button>
            <Button size="sm" variant="ghost" asChild>
              <Link to="/wingz/chat">Ask why</Link>
            </Button>
          </div>
        </WingzCard>
      ) : (
        <PlainCard>
          <Badge tone={stage === "kept" ? "ocean" : "green"}>{stage === "kept" ? "Still running" : "Rolled out"}</Badge>
          <p className="text-sm text-foreground">{stage === "kept" ? "You kept the test running. Wingz will tell you when there's more to decide." : "Rolled out. Wingz is watching for 14 days; follow it on the case."}</p>
          <Button size="sm" variant="outline" className="w-fit" asChild>
            <Link to={`/home/cases/${T.caseId}`}>Open Case #{T.caseId}</Link>
          </Button>
        </PlainCard>
      )}

      <Card className="overflow-hidden shadow-none">
        <table className="w-full text-sm">
          <thead className="text-left text-xs text-muted-foreground">
            <tr className="border-b border-border">
              {["Variation", "Visitors", "Conversions", "Conversion rate", "Improvement", "Probability to be best"].map((h) => (
                <th key={h} className="px-5 py-3 font-medium">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {R.table.map((r) => (
              <tr key={r[0]} className="border-b border-border last:border-0">
                {r.map((cell, i) => (
                  <td key={i} className="px-5 py-4 text-foreground">
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
      <PlainCard>
        <SectionTitle>Segments, in plain words</SectionTitle>
        <ul className="list-disc space-y-1 pl-5 text-sm text-foreground">
          {R.segments.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
        <p className="text-xs text-muted-foreground">Graphs and the full segment table stay in the Results tab, unchanged.</p>
      </PlainCard>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Roll out size labels?</DialogTitle>
            <DialogDescription>Wingz watches purchase conversion and average order value for 14 days after the roll-out, then closes the case. If either drops, it tells you and offers to roll back.</DialogDescription>
          </DialogHeader>
          <RadioGroup value={scope} onValueChange={setScope} className="space-y-2">
            {[
              ["everyone", "Everyone (mobile and desktop)"],
              ["mobile", "Mobile only (where the gain is)"],
            ].map(([v, l]) => (
              <label key={v} className="flex items-center gap-2 text-sm">
                <RadioGroupItem value={v} /> {l}
              </label>
            ))}
          </RadioGroup>
          <p className="text-xs text-muted-foreground">You can roll back any time from the campaign.</p>
          <DialogFooter>
            <Button variant="ghost" size="sm" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button
              size="sm"
              onClick={() => {
                setStage(T.caseId, "rolledOut");
                log(`Rolled out "${T.name}" to ${scope === "mobile" ? "mobile visitors" : "everyone"}`);
                setOpen(false);
                navigate(`/home/cases/${T.caseId}`);
              }}
            >
              Roll out
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AiPage>
  );
}
