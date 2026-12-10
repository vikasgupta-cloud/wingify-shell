// @summary Home › Cases › #id — one case: decision first, then what happened, evidence, why, timeline, discussion.

import { useState } from "react";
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
import { caseById, personName } from "@/data/aiFirst";
import { useAiFirstStore } from "@/store/aiFirst";
import { AiPage, CaseStatusBadge, EvidenceFooter, PersonChip, PlainCard, SectionTitle, WingzBadge, WingzCard } from "@/components/ai-first/parts";

export default function CasePage() {
  const { caseId = "" } = useParams();
  const c = caseById(caseId);
  const decided = useAiFirstStore((s) => s.caseDecisions[caseId]);
  const decide = useAiFirstStore((s) => s.decideCase);
  const [comment, setComment] = useState("");

  if (!c) {
    return (
      <AiPage title="Case not found">
        <Button asChild variant="outline">
          <Link to="/home/cases">Back to cases</Link>
        </Button>
      </AiPage>
    );
  }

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
      actions={<CaseStatusBadge status={c.status} />}
    >
      {c.decision && !decided && (
        <WingzCard>
          <div className="flex flex-wrap items-center gap-2">
            <WingzBadge>Wingz recommends</WingzBadge>
            <span className="text-xs text-muted-foreground">Decision by {personName(c.decision.approver)} (goal owner)</span>
          </div>
          <p className="text-lg font-medium text-foreground">{c.decision.title}</p>
          <p className="text-sm text-muted-foreground">{c.decision.body}</p>
          <div className="flex flex-wrap gap-2">
            <Button size="sm" asChild>
              <Link to={c.linkedTest?.path ?? "/web-experiment"}>{c.decision.primary}</Link>
            </Button>
            {c.decision.secondary && (
              <Button size="sm" variant="outline" onClick={() => decide(c.id, `${c.decision!.secondary} sent to ${personName(c.owner)} in Slack and email`)}>
                {c.decision.secondary}
              </Button>
            )}
            <Button size="sm" variant="ghost" asChild>
              <Link to="/wingz/chat">Ask why</Link>
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button size="sm" variant="ghost">
                  Dismiss
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuLabel>Why dismiss?</DropdownMenuLabel>
                {["We already knew this", "Not worth the effort now", "Against our brand rules"].map((r) => (
                  <DropdownMenuItem key={r} onSelect={() => decide(c.id, `Dismissed: ${r}`)}>
                    {r}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </WingzCard>
      )}
      {decided && (
        <PlainCard>
          <Badge tone="green">Decision recorded</Badge>
          <p className="text-sm text-foreground">{decided} · by Priya S. · just now</p>
        </PlainCard>
      )}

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
            {c.discussion.length === 0 && <p className="text-sm text-muted-foreground">No comments yet.</p>}
            {c.discussion.map((d) => (
              <div key={d.when + d.text} className="space-y-1">
                <p className="text-xs text-muted-foreground">
                  {personName(d.who)} · {d.when}
                </p>
                <p className="text-sm text-foreground">{d.text}</p>
              </div>
            ))}
            <Textarea placeholder="Add a comment, @mention a teammate, or ask Wingz about this case…" value={comment} onChange={(e) => setComment(e.target.value)} />
            <div className="flex gap-2">
              <Button size="sm" variant="outline" disabled={!comment.trim()} onClick={() => setComment("")}>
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
              <Badge tone="neutral">{c.linkedTest.status}</Badge>
              <Button size="sm" variant="link" asChild>
                <Link to={c.linkedTest.path}>Open in Web Experimentation</Link>
              </Button>
            </PlainCard>
          )}
          <PlainCard>
            <SectionTitle>Timeline</SectionTitle>
            <ol className="space-y-3">
              {c.timeline.map((t) => (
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
    </AiPage>
  );
}
