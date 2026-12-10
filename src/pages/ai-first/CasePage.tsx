// @summary Home › Cases › #id — one case: the decision first (fix path or test path), then what happened,
// evidence, why, linked test, timeline and discussion. Ask Wingz opens in a side panel.

import { useState, type ReactNode } from "react";
import { Link, useParams } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { caseById, personName, SIZE_TEST, type Case } from "@/data/aiFirst";
import { useAiFirstStore } from "@/store/aiFirst";
import { useCaseState } from "@/components/ai-first/caseState";
import CaseAskPanel from "@/components/ai-first/CaseAskPanel";
import FixTaskDialog from "@/components/ai-first/FixTaskDialog";
import { AiPage, CaseStatusBadge, EvidenceFooter, PersonChip, PlainCard, SectionTitle, WingzBadge, WingzCard } from "@/components/ai-first/parts";

function DemoButton({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return (
    <Button size="sm" variant="ghost" className="text-muted-foreground" onClick={onClick}>
      Demo: {children}
    </Button>
  );
}

function DismissMenu({ onPick }: { onPick: (r: string) => void }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button size="sm" variant="ghost">
          Dismiss
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuLabel>Why dismiss?</DropdownMenuLabel>
        {["We already knew this", "Not worth the effort now", "Against our brand rules"].map((r) => (
          <DropdownMenuItem key={r} onSelect={() => onPick(r)}>
            {r}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function DecisionBlock({ c, onAsk }: { c: Case; onAsk: () => void }) {
  const { fix, test } = useCaseState(c);
  const decided = useAiFirstStore((s) => s.caseDecisions[c.id]);
  const decide = useAiFirstStore((s) => s.decideCase);
  const setFix = useAiFirstStore((s) => s.setFixStage);
  const setTest = useAiFirstStore((s) => s.setTestStage);
  const log = useAiFirstStore((s) => s.log);
  const addLearning = useAiFirstStore((s) => s.addLearning);
  const [fixOpen, setFixOpen] = useState(false);

  if (decided)
    return (
      <PlainCard>
        <Badge tone="neutral">Decision recorded</Badge>
        <p className="text-sm text-foreground">{decided} · by Priya S.</p>
      </PlainCard>
    );

  // Fix path (flow 3)
  if (c.fix) {
    if (fix === "sent")
      return (
        <WingzCard>
          <WingzBadge>Fix in progress</WingzBadge>
          <p className="text-base font-medium text-foreground">Fix task sent to {personName(c.fix.to)} in Slack and email</p>
          <p className="text-sm text-muted-foreground">{c.fix.verify} Nothing else needs you until then.</p>
          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant="outline" onClick={onAsk}>
              Ask about this case
            </Button>
            <DemoButton
              onClick={() => {
                setFix(c.id, "verified");
                log(`Verified fix 4.13.1 for Case #${c.number}: ${c.fix!.recovered}`, "wingz");
              }}
            >
              fix 4.13.1 ships at 1:10 PM
            </DemoButton>
          </div>
        </WingzCard>
      );
    if (fix === "verified")
      return (
        <WingzCard>
          <Badge tone="green">Fix verified</Badge>
          <p className="text-base font-medium text-foreground">{c.fix.recovered}</p>
          <EvidenceFooter evidence={{ kind: "Measured", sources: ["Analytics", "Errors"], confidence: "high", asOf: "Today, 1:40 PM" }} />
          <div className="flex flex-wrap gap-2">
            <Button
              size="sm"
              onClick={() => {
                setFix(c.id, "closed");
                log(`Closed Case #${c.number} after the fix was verified`);
              }}
            >
              Close case
            </Button>
            <Button size="sm" variant="ghost" onClick={onAsk}>
              Ask why
            </Button>
          </div>
        </WingzCard>
      );
    if (fix === "closed")
      return (
        <PlainCard>
          <Badge tone="neutral">Closed</Badge>
          <p className="text-sm text-foreground">Closed today after the fix was verified. Wingz keeps watching Safari checkouts and reopens the case if the problem comes back.</p>
        </PlainCard>
      );
    return (
      <>
        <WingzCard>
          <div className="flex flex-wrap items-center gap-2">
            <WingzBadge>Wingz recommends</WingzBadge>
            <span className="text-xs text-muted-foreground">Decision by {personName(c.decision?.approver ?? c.owner)} (goal owner)</span>
          </div>
          <p className="text-lg font-medium text-foreground">{c.decision?.title}</p>
          <p className="text-sm text-muted-foreground">{c.decision?.body}</p>
          <div className="flex flex-wrap gap-2">
            <Button size="sm" onClick={() => setFixOpen(true)}>
              Create fix task
            </Button>
            <Button size="sm" variant="ghost" onClick={onAsk}>
              Ask why
            </Button>
            <DismissMenu onPick={(r) => decide(c.id, `Dismissed: ${r}`)} />
          </div>
        </WingzCard>
        <FixTaskDialog
          c={c}
          open={fixOpen}
          onOpenChange={setFixOpen}
          onSend={() => {
            setFix(c.id, "sent");
            setFixOpen(false);
            log(`Sent fix task for Case #${c.number} to ${personName(c.fix!.to)} in Slack and email`);
          }}
        />
      </>
    );
  }

  // Test path (flows 6 and 8)
  if (c.id === SIZE_TEST.caseId) {
    if (test === "pending")
      return (
        <WingzCard>
          <WingzBadge>Waiting for approval</WingzBadge>
          <p className="text-base font-medium text-foreground">Meera sent "{SIZE_TEST.name}" for approval</p>
          <p className="text-sm text-muted-foreground">Pre-launch check passed 6 of 6. You approve as goal owner.</p>
          <div className="flex flex-wrap gap-2">
            <Button size="sm" asChild>
              <Link to="/home/approvals">Open Approvals</Link>
            </Button>
            <Button size="sm" variant="outline" asChild>
              <Link to={`/web-experiment/review/${c.id}`}>Review test</Link>
            </Button>
          </div>
        </WingzCard>
      );
    if (test === "live" || test === "kept")
      return (
        <PlainCard>
          <Badge tone="ocean">Live</Badge>
          <p className="text-base font-medium text-foreground">"{SIZE_TEST.name}" is live on 50% of mobile visitors</p>
          <p className="text-sm text-muted-foreground">About 11 days to a confident result. Wingz pauses it on its own if average order value drops more than 3%.</p>
          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant="outline" asChild>
              <Link to={`/web-experiment/review/${c.id}`}>Open test</Link>
            </Button>
            <DemoButton
              onClick={() => {
                setTest(c.id, "result");
                log(`Test "${SIZE_TEST.name}" reached a result: +9.8% purchase conversion`, "wingz");
              }}
            >
              11 days later
            </DemoButton>
          </div>
        </PlainCard>
      );
    if (test === "result")
      return (
        <WingzCard>
          <WingzBadge>Result ready · decision by you</WingzBadge>
          <p className="text-lg font-medium text-foreground">{SIZE_TEST.result.headline}</p>
          <p className="text-sm text-muted-foreground">{SIZE_TEST.result.body}</p>
          <EvidenceFooter evidence={SIZE_TEST.result.evidence} />
          <Button size="sm" className="w-fit" asChild>
            <Link to={`/web-experiment/result/${c.id}`}>Review result</Link>
          </Button>
        </WingzCard>
      );
    if (test === "rolledOut")
      return (
        <PlainCard>
          <Badge tone="green">Rolled out · watching</Badge>
          <p className="text-base font-medium text-foreground">Size labels are live for everyone</p>
          <p className="text-sm text-muted-foreground">Wingz watches purchase conversion and average order value for 14 days, then closes the case. If either drops, it tells you and offers to roll back.</p>
          <DemoButton
            onClick={() => {
              setTest(c.id, "closed");
              addLearning({ id: "l-size", text: "Showing the selected size on mobile product pages lifts purchase conversion (+9.8%)", source: `Test won · Case #${c.number}`, scope: "All answers", added: "4 Jan", by: "wingz", early: true });
              log(`Closed Case #${c.number} after a 14-day watch; saved the learning`, "wingz");
            }}
          >
            14 days later
          </DemoButton>
        </PlainCard>
      );
    if (test === "closed")
      return (
        <PlainCard>
          <Badge tone="neutral">Closed · won</Badge>
          <p className="text-sm text-foreground">Closed on 4 Jan after a 14-day watch with no drop. Measured lift: +9.8% purchase conversion on mobile product pages.</p>
          <p className="text-sm text-muted-foreground">
            Learning saved as "early" (from one test) in{" "}
            <Link className="text-link underline-offset-4 hover:underline" to="/wingz/learned">
              What Wingz has learned
            </Link>
            .
          </p>
        </PlainCard>
      );
  }

  if (!c.decision) return null;
  return (
    <WingzCard>
      <div className="flex flex-wrap items-center gap-2">
        <WingzBadge>Wingz recommends</WingzBadge>
        <span className="text-xs text-muted-foreground">Decision by {personName(c.decision.approver)} (goal owner)</span>
      </div>
      <p className="text-lg font-medium text-foreground">{c.decision.title}</p>
      <p className="text-sm text-muted-foreground">{c.decision.body}</p>
      <div className="flex flex-wrap gap-2">
        <Button size="sm" asChild>
          <Link to={c.id === SIZE_TEST.caseId ? `/web-experiment/review/${c.id}` : c.linkedTest?.path ?? "/web-experiment"}>{c.decision.primary}</Link>
        </Button>
        <Button size="sm" variant="ghost" onClick={onAsk}>
          Ask why
        </Button>
        <DismissMenu onPick={(r) => decide(c.id, `Dismissed: ${r}`)} />
      </div>
    </WingzCard>
  );
}

export default function CasePage() {
  const { caseId = "" } = useParams();
  const c = caseById(caseId);
  const { status, extra, test } = useCaseState(c);
  const allComments = useAiFirstStore((s) => s.comments);
  const comments = allComments[caseId] ?? [];
  const addComment = useAiFirstStore((s) => s.addComment);
  const log = useAiFirstStore((s) => s.log);
  const [comment, setComment] = useState("");
  const [askOpen, setAskOpen] = useState(false);

  if (!c || !status) {
    return (
      <AiPage title="Case not found">
        <Button asChild variant="outline">
          <Link to="/home/cases">Back to cases</Link>
        </Button>
      </AiPage>
    );
  }
  const testStatus = c.id === SIZE_TEST.caseId ? ({ pending: "Waiting for approval", live: "Live", kept: "Live", result: "Result ready", rolledOut: "Rolled out", closed: "Rolled out" } as Record<string, string>)[test ?? ""] ?? "Draft" : c.linkedTest?.status;

  return (
    <AiPage
      title={c.title}
      subtitle={
        <span className="inline-flex flex-wrap items-center gap-3">
          <Link to="/home/cases" className="hover:underline">
            Cases
          </Link>
          <span>›</span>
          <span>Case #{c.number}</span>
          <span>·</span>
          <span>{c.area}</span>
          <span>·</span>
          <span>Opened {c.opened} by Wingz</span>
        </span>
      }
      actions={
        <>
          <CaseStatusBadge status={status} />
          <Button size="sm" variant="outline" onClick={() => setAskOpen(true)}>
            Ask about this case
          </Button>
        </>
      }
    >
      <DecisionBlock c={c} onAsk={() => setAskOpen(true)} />

      <div className="grid gap-4 md:grid-cols-3">
        <PlainCard>
          <p className="text-xs text-muted-foreground">{c.impactKind === "risk" ? "Revenue at risk" : "Revenue effect"}</p>
          <p className="text-2xl font-semibold text-foreground">{c.impact}</p>
        </PlainCard>
        <PlainCard>
          <p className="text-xs text-muted-foreground">Owner</p>
          <PersonChip id={c.owner} withRole />
        </PlainCard>
        <PlainCard>
          <p className="text-xs text-muted-foreground">Confidence</p>
          <p className="text-2xl font-semibold capitalize text-foreground">{c.confidence}</p>
        </PlainCard>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
        <div className="space-y-6">
          <PlainCard>
            <SectionTitle>What happened</SectionTitle>
            <p className="text-sm text-foreground">{c.whatHappened}</p>
            <p className="text-sm text-muted-foreground">{c.summary}</p>
          </PlainCard>
          <PlainCard>
            <SectionTitle>Evidence</SectionTitle>
            <ul className="space-y-3">
              {c.evidence.map((e) => (
                <li key={e.source + e.text} className="flex items-start gap-3 text-sm">
                  <Badge tone="neutral" size="sm" className="mt-0.5 shrink-0">
                    {e.source}
                  </Badge>
                  <span className="text-foreground">{e.text}</span>
                </li>
              ))}
            </ul>
            <EvidenceFooter evidence={c.evidenceFooter} />
          </PlainCard>
          <PlainCard>
            <SectionTitle>Why Wingz thinks this</SectionTitle>
            <ul className="list-disc space-y-1 pl-5 text-sm text-foreground">
              {c.why.map((w) => (
                <li key={w}>{w}</li>
              ))}
            </ul>
          </PlainCard>
          <PlainCard>
            <SectionTitle>Discussion</SectionTitle>
            {c.discussion.length + comments.length === 0 && <p className="text-sm text-muted-foreground">No comments yet.</p>}
            {[...c.discussion, ...comments].map((d, i) => (
              <div key={i} className="space-y-1">
                <p className="text-xs text-muted-foreground">
                  {personName(d.who)} · {d.when}
                </p>
                <p className={d.who === "wingz" ? "rounded-md bg-highlight-bg p-3 text-sm text-foreground" : "text-sm text-foreground"}>
                  {d.text.split(/(@[A-Za-z]+(?: [A-Z]\.)?)/g).map((part, k) => (part.startsWith("@") ? <span key={k} className="font-semibold">{part}</span> : part))}
                </p>
              </div>
            ))}
            <Textarea placeholder="Add a comment, @mention a teammate (@Meera, @Kabir) or ask @Wingz…" value={comment} onChange={(e) => setComment(e.target.value)} />
            <p className="text-xs text-muted-foreground">People you @mention get it in Slack. Replies from Slack show up here.</p>
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="outline"
                disabled={!comment.trim()}
                onClick={() => {
                  const t = comment.trim();
                  addComment(c.id, t);
                  const m = t.match(/@(Meera|Kabir|Rahul|Arjun)/i);
                  if (m) log(`Mentioned ${m[1]} on Case #${c.number}; sent to them in Slack`);
                  if (/@wingz/i.test(t)) {
                    const hit = c.ask?.[0];
                    addComment(c.id, hit ? `${hit.a} (Answered from this case's evidence.)` : "I checked this case's evidence: the signals agree, and nothing new has come in since it opened.", "wingz");
                  }
                  setComment("");
                }}
              >
                Comment
              </Button>
            </div>
          </PlainCard>
        </div>
        <aside className="space-y-4">
          {c.linkedTest && (
            <PlainCard>
              <SectionTitle>Linked test</SectionTitle>
              <p className="text-sm text-foreground">{c.linkedTest.name}</p>
              <Badge tone="neutral">{testStatus}</Badge>
              <Button size="sm" variant="link" asChild>
                <Link to={c.id === SIZE_TEST.caseId ? `/web-experiment/review/${c.id}` : c.linkedTest.path}>Open in Web Experimentation</Link>
              </Button>
            </PlainCard>
          )}
          <PlainCard>
            <SectionTitle>Timeline</SectionTitle>
            <ol className="space-y-3">
              {[...c.timeline, ...extra].map((t) => (
                <li key={t.date + t.text} className="text-sm">
                  <p className="text-xs text-muted-foreground">
                    {t.date}
                    {t.who ? ` · ${personName(t.who)}` : " · Wingz"}
                  </p>
                  <p className="text-foreground">{t.text}</p>
                </li>
              ))}
            </ol>
          </PlainCard>
        </aside>
      </div>
      <CaseAskPanel c={c} open={askOpen} onOpenChange={setAskOpen} />
    </AiPage>
  );
}
