// @summary Flow 4 — Wingz › Ask (clarify, answer with sources, correct with scope, pin), Home › Watchlist, Home › Team activity.

import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Textarea } from "@/components/ui/textarea";
import { ASK_SCRIPT as S, personName, TEAM_ACTIVITY, WATCHLIST, type WatchItem } from "@/data/aiFirst";
import { useAiFirstStore } from "@/store/aiFirst";
import { AiPage, CaseLink, EvidenceFooter, PlainCard, SectionTitle, WingzBadge, WingzCard } from "@/components/ai-first/parts";

type Turn = { q: string; a?: string; full?: boolean };

const ASKED_PIN: WatchItem = { id: "w-ask", metric: "Revenue by device", scope: "Mobile vs desktop", now: "₹4.1L / day", change: "−6% on 25 Nov, recovered", threshold: "Alert if mobile revenue drops more than 5% in a day", series: [4.3, 4.4, 4.1, 3.9, 4.2, 4.1, 4.1] };

export function AskPage() {
  const [params] = useSearchParams();
  const context = params.get("context");
  const [turns, setTurns] = useState<Turn[]>([]);
  const [stage, setStage] = useState<"idle" | "clarify" | "answered">("idle");
  const [text, setText] = useState("");
  const [correctOpen, setCorrectOpen] = useState(false);
  const [correction, setCorrection] = useState("The 25 Nov dip also included our planned payment-provider maintenance.");
  const [scope, setScope] = useState("all");
  const [corrected, setCorrected] = useState<string | null>(null);
  const pinned = useAiFirstStore((s) => s.pinned);
  const pin = useAiFirstStore((s) => s.pin);
  const addLearning = useAiFirstStore((s) => s.addLearning);
  const log = useAiFirstStore((s) => s.log);

  const ask = (q: string) => {
    setText("");
    if (stage === "idle") {
      setTurns([{ q }]);
      setStage("clarify");
      return;
    }
    setTurns((t) => [...t, { q, a: S.followUpAnswers[q] ?? "In this prototype Wingz answers the suggested questions. In the product the answer uses your data, goal and business profile." }]);
  };

  return (
    <AiPage
      title="Ask Wingz"
      subtitle="Ask about campaigns, recordings, heatmaps and test ideas. Wingz says what it checked and how sure it is."
      actions={
        <Button size="sm" variant="ghost" asChild>
          <Link to="/wingz/chat">Open classic chat</Link>
        </Button>
      }
    >
      {context && (
        <PlainCard>
          <p className="text-sm text-foreground">
            Asking about: <span className="font-medium">{context}</span>
          </p>
        </PlainCard>
      )}
      {turns.length === 0 && (
        <div className="flex flex-wrap gap-2">
          {[S.question, "Which page loses the most money on mobile?", "What changed after release 4.12?"].map((q) => (
            <Button key={q} size="sm" variant="outline" onClick={() => ask(q)}>
              {q}
            </Button>
          ))}
        </div>
      )}
      <div className="space-y-6">
        {turns.map((t, i) => (
          <div key={i} className="space-y-3">
            <p className="ml-auto w-fit max-w-[70%] rounded-md bg-muted px-4 py-2 text-sm text-foreground">{t.q}</p>
            {i === 0 && stage === "clarify" && (
              <PlainCard>
                <WingzBadge />
                <p className="text-sm text-foreground">{S.clarify.prompt} I'll check the release calendar and your sale dates for that day.</p>
                <div className="flex flex-wrap gap-2">
                  {S.clarify.options.map((o) => (
                    <Button key={o} size="sm" variant="outline" onClick={() => setStage("answered")}>
                      {o}
                    </Button>
                  ))}
                </div>
              </PlainCard>
            )}
            {i === 0 && stage === "answered" && (
              <WingzCard>
                <div className="flex flex-wrap items-center gap-2">
                  <WingzBadge />
                  <span className="text-xs text-muted-foreground">Checked:</span>
                  {S.checked.map((c) => (
                    <Badge key={c} tone="neutral" size="sm">
                      {c}
                    </Badge>
                  ))}
                </div>
                <p className="text-lg font-medium text-foreground">{S.headline}</p>
                <p className="text-sm text-foreground">{corrected ? `${S.body} Corrected: ${corrected}` : S.body}</p>
                <div className="flex h-40 items-end gap-2 rounded-md bg-background p-4">
                  {[44, 46, 45, 47, 46, 43, 30, 45, 46, 47, 46, 48, 47, 46].map((h, k) => (
                    <div key={k} className={k === 6 ? "w-full rounded-sm bg-foreground" : "w-full rounded-sm bg-muted-foreground/30"} style={{ height: `${h * 2}%` }} />
                  ))}
                </div>
                <p className="text-xs text-muted-foreground">Revenue by day, last 14 days · Tue 25 Nov highlighted</p>
                <div className="flex flex-wrap gap-2">
                  {S.sources.map((s2) => (
                    <Badge key={s2} tone="neutral" size="sm">
                      {s2}
                    </Badge>
                  ))}
                </div>
                <EvidenceFooter evidence={S.evidence} />
                {corrected && <Badge tone="green">Correction saved · {scope === "all" ? "remembered for all answers" : "this answer only"}</Badge>}
                <div className="flex flex-wrap gap-2">
                  <Button size="sm" variant="outline" asChild>
                    <Link to="/home/cases/142">Open Case #142</Link>
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={pinned.includes(ASKED_PIN.id)}
                    onClick={() => {
                      pin(ASKED_PIN.id);
                      log("Pinned \"Revenue by device\" to the watchlist");
                    }}
                  >
                    {pinned.includes(ASKED_PIN.id) ? "Pinned to watchlist" : "Pin chart to watchlist"}
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => setCorrectOpen(true)}>
                    Not quite right
                  </Button>
                </div>
              </WingzCard>
            )}
            {t.a && (
              <WingzCard>
                <WingzBadge />
                <p className="text-sm text-foreground">{t.a}</p>
                <EvidenceFooter evidence={S.evidence} />
              </WingzCard>
            )}
          </div>
        ))}
      </div>
      {stage === "answered" && (
        <div className="flex flex-wrap gap-2">
          <span className="text-xs text-muted-foreground">Ask next:</span>
          {S.followUps
            .filter((q) => !turns.some((t) => t.q === q))
            .map((q) => (
              <Button key={q} size="sm" variant="outline" onClick={() => ask(q)}>
                {q}
              </Button>
            ))}
        </div>
      )}
      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          if (text.trim()) ask(text.trim());
        }}
      >
        <Input value={text} onChange={(e) => setText(e.target.value)} placeholder="Ask a question. Type # to pick a case, page or test" />
        <Button type="submit" disabled={!text.trim()}>
          Ask
        </Button>
      </form>

      <Dialog open={correctOpen} onOpenChange={setCorrectOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>What's not right?</DialogTitle>
            <DialogDescription>Wingz will fix this answer. Choose whether it should remember this for future answers.</DialogDescription>
          </DialogHeader>
          <Textarea rows={3} value={correction} onChange={(e) => setCorrection(e.target.value)} />
          <div className="space-y-2">
            <Label>Remember this for</Label>
            <RadioGroup value={scope} onValueChange={setScope} className="space-y-2">
              <label className="flex items-center gap-2 text-sm">
                <RadioGroupItem value="all" /> All answers (saved in What Wingz has learned)
              </label>
              <label className="flex items-center gap-2 text-sm">
                <RadioGroupItem value="one" /> Only this answer
              </label>
            </RadioGroup>
          </div>
          <DialogFooter>
            <Button size="sm" variant="ghost" onClick={() => setCorrectOpen(false)}>
              Cancel
            </Button>
            <Button
              size="sm"
              onClick={() => {
                setCorrected(correction);
                if (scope === "all") addLearning({ id: "l-correct", text: correction, source: "Correction in Ask", scope: "All answers", added: "Today", by: "priya" });
                log(`Corrected a Wingz answer (${scope === "all" ? "all answers" : "this answer only"})`);
                setCorrectOpen(false);
              }}
            >
              Save correction
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AiPage>
  );
}

function Spark({ series }: { series: number[] }) {
  const max = Math.max(...series);
  const min = Math.min(...series);
  return (
    <div className="flex h-12 items-end gap-1">
      {series.map((v, i) => (
        <div key={i} className="w-3 rounded-sm bg-muted-foreground/40" style={{ height: `${20 + ((v - min) / (max - min || 1)) * 80}%` }} />
      ))}
    </div>
  );
}

export function WatchlistPage() {
  const pinned = useAiFirstStore((s) => s.pinned);
  const alert = useAiFirstStore((s) => s.watchAlert);
  const setAlert = useAiFirstStore((s) => s.setWatchAlert);
  const log = useAiFirstStore((s) => s.log);
  const items = [...WATCHLIST, ASKED_PIN].filter((w) => pinned.includes(w.id));
  return (
    <AiPage title="Watchlist" subtitle="Metrics you pinned from answers and reports. Wingz watches them and tells you when one moves past your threshold.">
      {alert && (
        <WingzCard>
          <WingzBadge>Watched metric moved</WingzBadge>
          <p className="text-base font-medium text-foreground">Revenue per visitor fell 6% yesterday (₹41.2 → ₹38.7)</p>
          <p className="text-sm text-muted-foreground">Mostly UAE mobile traffic at the shipping step. Wingz added it to Case #155.</p>
          <div className="flex gap-2">
            <Button size="sm" asChild>
              <Link to="/home/cases/155">Open Case #155</Link>
            </Button>
          </div>
        </WingzCard>
      )}
      <div className="grid gap-4 md:grid-cols-2">
        {items.map((w) => (
          <PlainCard key={w.id}>
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-foreground">{w.metric}</p>
                <p className="text-xs text-muted-foreground">{w.scope}</p>
              </div>
              <Spark series={w.series} />
            </div>
            <p className="text-2xl font-semibold text-foreground">{w.now}</p>
            <p className="text-xs text-muted-foreground">
              {w.change} · {w.threshold}
            </p>
          </PlainCard>
        ))}
      </div>
      {!alert && (
        <Button
          size="sm"
          variant="ghost"
          className="w-fit text-muted-foreground"
          onClick={() => {
            setAlert(true);
            log("Watchlist alert: revenue per visitor fell 6%", "wingz");
          }}
        >
          Demo: a watched metric moves
        </Button>
      )}
    </AiPage>
  );
}

export function TeamActivityPage() {
  return (
    <AiPage title="Team activity" subtitle="What people did with Wingz this week, across the app, Slack and AI assistants.">
      <PlainCard>
        <SectionTitle>This week</SectionTitle>
        <div className="divide-y divide-border">
          {TEAM_ACTIVITY.map((a, i) => (
            <div key={i} className="flex flex-wrap items-center justify-between gap-4 py-3">
              <div>
                <p className="text-sm text-foreground">
                  <span className="font-medium">{personName(a.who)}</span> · {a.text}
                </p>
                <p className="text-xs text-muted-foreground">{a.when}</p>
              </div>
              {a.caseId && <CaseLink id={a.caseId} />}
            </div>
          ))}
        </div>
      </PlainCard>
    </AiPage>
  );
}
