// @summary Home › Today — the findings feed: what Wingz found, ranked by effect on the goal.

import { Link } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { APPROVALS, CASES, SIZE_TEST, TODAY_FINDINGS, WINGZ_QUESTIONS, type Finding } from "@/data/aiFirst";
import { useGoal } from "@/components/ai-first/useGoal";
import { caseStatus } from "@/components/ai-first/caseState";
import { useAiFirstStore } from "@/store/aiFirst";
import { AiPage, CaseLink, EvidenceFooter, PlainCard, SectionTitle, WingzBadge, WingzCard } from "@/components/ai-first/parts";

const DISMISS_REASONS = ["We already knew this", "Not relevant to our business", "The numbers look wrong", "Against our brand rules"];

export default function TodayPage() {
  const dismissed = useAiFirstStore((s) => s.dismissedFindings);
  const dismissRaw = useAiFirstStore((s) => s.dismissFinding);
  const addLearning = useAiFirstStore((s) => s.addLearning);
  const dayOne = useAiFirstStore((s) => s.dayOne);
  const setDayOne = useAiFirstStore((s) => s.setDayOne);
  const answers = useAiFirstStore((s) => s.answers);
  const answer = useAiFirstStore((s) => s.answer);
  const setProfile = useAiFirstStore((s) => s.setProfile);
  const log = useAiFirstStore((s) => s.log);
  const autonomySuggestion = useAiFirstStore((s) => s.autonomySuggestion);
  const GOAL = useGoal();
  const question = WINGZ_QUESTIONS.find((q) => !answers[q.id]);
  const answered = WINGZ_QUESTIONS.find((q) => answers[q.id] && answers[q.id] !== "skip");
  const dismiss = (id: string, reason: string) => {
    dismissRaw(id, reason);
    if (reason === "Against our brand rules") {
      const f = TODAY_FINDINGS.find((x) => x.id === id);
      addLearning({ id: `rule-${id}`, text: `Don't suggest changes like "${f?.title ?? id}"`, source: "Rule from a dismissed suggestion", scope: "All answers", added: "Today", by: "priya" });
    }
  };
  const approvals = useAiFirstStore((s) => s.approvals);
  const fixStage = useAiFirstStore((s) => s.fixStage);
  const testStage = useAiFirstStore((s) => s.testStage);
  const t151 = testStage[SIZE_TEST.caseId];
  const chatgptDraft = useAiFirstStore((s) => s.chatgptDraft);
  const waiting = APPROVALS.filter((a) => !approvals[a.id]).length + (t151 === "pending" && !approvals["launch-151"] ? 1 : 0) + (chatgptDraft && !approvals["launch-148"] ? 1 : 0);
  const resultFinding: Finding = { id: "f-result", kind: "Result", title: "Size-label test won: +9.8% purchase conversion", body: "Variation B wins on mobile (+14%); desktop is flat. Average order value held, so the guardrail passed.", impact: "+₹2.1L / week if rolled out", caseId: SIZE_TEST.caseId, primary: "Review result", evidence: SIZE_TEST.result.evidence };
  const handled = (f: Finding) => (f.id === "f0" && fixStage["158"]) || (f.id === "f1" && t151 && t151 !== "draft");
  const visible = [...(t151 === "result" ? [resultFinding] : []), ...TODAY_FINDINGS.filter((f) => !handled(f))].filter((f) => !dismissed[f.id]);
  const openCases = CASES.filter((c) => caseStatus(c, fixStage[c.id], testStage[c.id]) !== "Closed");
  const needDecision = openCases.filter((c) => caseStatus(c, fixStage[c.id], testStage[c.id]) === "Needs a decision").length;
  const progress = Math.round(((GOAL.current - GOAL.from) / (GOAL.target - GOAL.from)) * 100);

  return (
    <AiPage
      title="Good morning, Priya"
      subtitle={`Wingz found ${visible.length} things worth your attention since yesterday. Ranked by how much they move your goal.`}
      actions={
        <>
          <Button variant="ghost" size="sm" asChild>
            <Link to="/prototype">Prototype guide</Link>
          </Button>
          <Button variant="outline" size="sm" asChild>
            <Link to="/home/approvals">Approvals ({waiting})</Link>
          </Button>
          <Button variant="outline" size="sm" asChild>
            <Link to="/wingz/ask">Ask Wingz</Link>
          </Button>
        </>
      }
    >
      {dayOne && (
        <WingzCard>
          <div className="flex flex-wrap items-center gap-2">
            <WingzBadge>Day one</WingzBadge>
            <span className="text-sm font-medium text-foreground">These first findings come from your website, GA4 and industry benchmarks</span>
          </div>
          <p className="text-sm text-muted-foreground">Collecting data from your own visitors: 820 of 5,000 sessions (or 500 recordings). About 3 days until live findings.</p>
          <div className="h-2 w-full max-w-md overflow-hidden rounded-full bg-background">
            <div className="h-full w-[16%] rounded-full bg-foreground" />
          </div>
          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant="ghost" className="text-muted-foreground" onClick={() => { setDayOne(false); log("Live findings ready: 5,000 sessions collected", "wingz"); }}>
              Demo: 3 days later, live findings ready
            </Button>
          </div>
        </WingzCard>
      )}

      <div className="grid gap-4 md:grid-cols-4">
        <PlainCard>
          <p className="text-xs text-muted-foreground">Goal · {GOAL.title}</p>
          <p className="text-2xl font-semibold text-foreground">{GOAL.current}%</p>
          <p className="text-xs text-muted-foreground">
            {GOAL.from}% → {GOAL.target}% by {GOAL.by} · {progress}% of the way
          </p>
        </PlainCard>
        <PlainCard>
          <p className="text-xs text-muted-foreground">Open cases</p>
          <p className="text-2xl font-semibold text-foreground">{openCases.length}</p>
          <p className="text-xs text-muted-foreground">{needDecision} need a decision</p>
        </PlainCard>
        <PlainCard>
          <p className="text-xs text-muted-foreground">Waiting for approval</p>
          <p className="text-2xl font-semibold text-foreground">{waiting}</p>
          <p className="text-xs text-muted-foreground">Oldest: 1 day</p>
        </PlainCard>
        <PlainCard>
          <p className="text-xs text-muted-foreground">AI agent share of traffic</p>
          <p className="text-2xl font-semibold text-foreground">3%</p>
          <p className="text-xs text-muted-foreground">Up from 2% last month</p>
        </PlainCard>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
        <div className="space-y-4">
          <SectionTitle>Findings</SectionTitle>
          {question && (
            <PlainCard>
              <div className="flex flex-wrap items-center gap-2">
                <WingzBadge>Wingz has a question</WingzBadge>
                <span className="text-xs text-muted-foreground">At most one a day</span>
              </div>
              <p className="text-base font-medium text-foreground">{question.question}</p>
              <p className="text-sm text-muted-foreground">{question.why}</p>
              <div className="flex flex-wrap gap-2">
                {question.options.map((o) => (
                  <Button key={o} size="sm" variant="outline" onClick={() => { answer(question.id, o); setProfile(question.profileLabel, o); log(`Answered Wingz: ${question.profileLabel} = ${o}`); }}>
                    {o}
                  </Button>
                ))}
                <Button size="sm" variant="ghost" onClick={() => answer(question.id, "skip")}>
                  Don't ask again
                </Button>
              </div>
            </PlainCard>
          )}
          {answered && (
            <p className="text-xs text-muted-foreground">
              Saved "{answers[answered.id]}" as {answered.profileLabel.toLowerCase()} in the{" "}
              <Link to="/home/business-profile" className="text-link underline-offset-4 hover:underline">
                business profile
              </Link>
              . UAE findings are re-ranked.
            </p>
          )}
          {visible.length === 0 && (
            <PlainCard>
              <Badge tone="green">All clear</Badge>
              <p className="text-sm font-medium text-foreground">Nothing needs you right now</p>
              <p className="text-sm text-muted-foreground">Wingz checked 14 pages, 3 funnels and 2 running tests at 9:00 AM. Next check at 1:00 PM.</p>
            </PlainCard>
          )}
          {visible.map((f) => (
            <WingzCard key={f.id}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Badge tone="neutral">{f.kind}</Badge>
                  {f.caseId && <CaseLink id={f.caseId} />}
                </div>
                <span className="text-sm font-semibold text-foreground">{f.impact}</span>
              </div>
              <p className="text-base font-medium text-foreground">{f.title}</p>
              <p className="text-sm text-muted-foreground">{f.body}</p>
              <EvidenceFooter evidence={f.evidence} />
              <div className="flex flex-wrap items-center gap-2">
                <Button size="sm" asChild>
                  <Link to={f.id === "f-result" ? `/web-experiment/result/${f.caseId}` : f.caseId ? `/home/cases/${f.caseId}` : "/web-experiment"}>{f.primary}</Link>
                </Button>
                <Button size="sm" variant="ghost" asChild>
                  <Link to="/wingz/ask">Ask why</Link>
                </Button>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button size="sm" variant="ghost">
                      Dismiss
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="start">
                    <DropdownMenuLabel>Why dismiss this?</DropdownMenuLabel>
                    {DISMISS_REASONS.map((r) => (
                      <DropdownMenuItem key={r} onSelect={() => dismiss(f.id, r)}>
                        {r}
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </WingzCard>
          ))}
          {Object.keys(dismissed).length > 0 && (
            <p className="text-xs text-muted-foreground">
              {Object.keys(dismissed).length} dismissed. Your reasons go to{" "}
              <Link to="/wingz/learned" className="text-link underline-offset-4 hover:underline">
                What Wingz has learned
              </Link>
              .
            </p>
          )}
        </div>

        <aside className="space-y-4">
          {autonomySuggestion === "open" && (
            <WingzCard>
              <WingzBadge>Wingz suggests</WingzBadge>
              <p className="text-sm text-foreground">Let Wingz launch surveys on its own. You approved the last 12 without changes.</p>
              <Button size="sm" variant="outline" className="w-fit" asChild>
                <Link to="/wingz/autonomy">Review</Link>
              </Button>
            </WingzCard>
          )}
          <PlainCard>
            <div className="flex items-center gap-2">
              <WingzBadge>Ask Wingz</WingzBadge>
            </div>
            <Input placeholder="Why did revenue dip on Tuesday?" />
            <div className="flex flex-col items-start gap-1">
              {["Which page loses the most money on mobile?", "What changed after release 4.12?"].map((q) => (
                <Button key={q} variant="link" size="sm" asChild>
                  <Link to="/wingz/ask">{q}</Link>
                </Button>
              ))}
            </div>
          </PlainCard>
          <PlainCard>
            <SectionTitle>Context Wingz is using</SectionTitle>
            <ul className="space-y-1 text-sm text-muted-foreground">
              <li>Goal: purchase conversion {GOAL.from}% → {GOAL.target}%</li>
              <li>Guardrail: average order value</li>
              <li>Diwali sale ended 10 Nov; baseline adjusted</li>
              <li>Release calendar: 4.12.2 on Tuesday</li>
            </ul>
            <Button variant="link" size="sm" asChild>
              <Link to="/home/business-profile">Edit business profile</Link>
            </Button>
          </PlainCard>
          <PlainCard>
            <SectionTitle>Recently closed</SectionTitle>
            <p className="text-sm text-muted-foreground">
              <CaseLink id="142" /> · Coupons fail on Android · rolled out 5 Dec, watching until 19 Dec
            </p>
          </PlainCard>
        </aside>
      </div>
    </AiPage>
  );
}
