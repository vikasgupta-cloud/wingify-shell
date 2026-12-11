// @summary Home › Wingz: the one place to start the day. Replaces Today, Cases, Approvals, Ask, Watchlist,
// Weekly review and Notifications. Wingz brings each piece of work to a single decision; everything else it handles.

import { useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { AskWingz } from "@/components/ai-first/AskWingz";
import { ItemCard } from "@/components/ai-first/ItemCard";
import { useLiveItems } from "@/components/ai-first/items";
import { AiPage, SectionTitle, WingzBadge } from "@/components/ai-first/parts";
import { useGoal } from "@/components/ai-first/useGoal";
import { useAiFirstStore } from "@/store/aiFirst";

const NEEDS_LIMIT = 3;

export default function WingzHomePage() {
  const live = useLiveItems();
  const goal = useGoal();
  const dayOne = useAiFirstStore((s) => s.dayOne);
  const setDayOne = useAiFirstStore((s) => s.setDayOne);
  const pinned = useAiFirstStore((s) => s.pinned);
  const startPage = useAiFirstStore((s) => s.startPage);
  const setStartPage = useAiFirstStore((s) => s.setStartPage);
  const channel = useAiFirstStore((s) => s.reach.channel);
  const [showAllNeeds, setShowAllNeeds] = useState(false);
  const [showDone, setShowDone] = useState(false);

  const needs = live.filter((l) => l.step.state === "needs" && !l.undone);
  const onit = live.filter((l) => l.step.state === "onit" || (l.undone && l.step.state !== "done"));
  const done = live.filter((l) => l.step.state === "done");
  const progress = Math.round(((goal.current - goal.from) / (goal.target - goal.from)) * 100);
  const visibleNeeds = showAllNeeds ? needs : needs.slice(0, NEEDS_LIMIT);

  const summary =
    needs.length === 0
      ? "Nothing needs you right now. I'll bring the next decision when it's ready."
      : `${needs.length === 1 ? "One decision needs" : `${needs.length} decisions need`} you, about a minute in all. I'm handling ${onit.length} other ${onit.length === 1 ? "thing" : "things"}.`;

  return (
    <AiPage
      title="Good morning, Priya"
      subtitle={summary}
      actions={
        <Button size="sm" variant="ghost" onClick={() => setStartPage(startPage === "home" ? "dashboard" : "home")}>
          {startPage === "home" ? "Start on Dashboard instead" : "Make this my start page"}
        </Button>
      }
    >
      {dayOne && (
        <Card className="flex flex-wrap items-center gap-3 border-transparent bg-highlight-bg p-5 shadow-none">
          <WingzBadge>Day one</WingzBadge>
          <p className="flex-1 text-sm text-foreground">
            I read your website and 30 days of data. These are the first things I found; the rest I'll keep watching. Change what I may do on my own any time in the{" "}
            <Link to="/home/playbook" className="text-link underline-offset-4 hover:underline">
              Playbook
            </Link>
            .
          </p>
          <Button size="sm" variant="ghost" onClick={() => setDayOne(false)}>
            Got it
          </Button>
        </Card>
      )}

      <Link to="/home/playbook" className="block">
        <Card className="flex flex-wrap items-center gap-x-8 gap-y-3 p-5 shadow-none transition-colors hover:bg-muted/40">
          <div className="space-y-1">
            <p className="text-xs text-muted-foreground">Goal · {goal.title}</p>
            <p className="text-lg font-semibold text-foreground">
              {goal.current}% <span className="text-sm font-normal text-muted-foreground">of {goal.target}% by {goal.by}</span>
            </p>
          </div>
          <div className="min-w-48 flex-1 space-y-1">
            <div className="h-2 overflow-hidden rounded-full bg-muted">
              <div className="h-full rounded-full bg-foreground" style={{ width: `${progress}%` }} />
            </div>
            <p className="text-xs text-muted-foreground">
              {progress}% of the way · {goal.measured} (measured) · {goal.estimated.split(" (")[0]} (estimated)
            </p>
          </div>
          {pinned.map((p) => (
            <div key={p} className="space-y-1">
              <p className="text-xs text-muted-foreground">Pinned</p>
              <p className="text-sm font-medium text-foreground">{p}</p>
            </div>
          ))}
        </Card>
      </Link>

      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="space-y-10">
          <section className="space-y-3" aria-label="Needs you">
            <SectionTitle>Needs you {needs.length > 0 && <span className="text-muted-foreground">· {needs.length}</span>}</SectionTitle>
            {needs.length === 0 && (
              <Card className="p-5 text-sm text-muted-foreground shadow-none">All clear. Wingz will bring the next decision here, and to {channel} if it's urgent.</Card>
            )}
            {visibleNeeds.map((l) => (
              <ItemCard key={l.item.id} live={l} />
            ))}
            {needs.length > NEEDS_LIMIT && !showAllNeeds && (
              <Button variant="ghost" size="sm" onClick={() => setShowAllNeeds(true)}>
                Show {needs.length - NEEDS_LIMIT} more (smaller impact)
              </Button>
            )}
          </section>

          <section className="space-y-3" aria-label="Wingz is on it">
            <SectionTitle>Wingz is on it {onit.length > 0 && <span className="text-muted-foreground">· {onit.length}</span>}</SectionTitle>
            <p className="-mt-1 text-sm text-muted-foreground">No action needed. Wingz comes back when there's a result or a decision.</p>
            {onit.map((l) => (
              <ItemCard key={l.item.id} live={l} compact />
            ))}
          </section>

          <section className="space-y-3" aria-label="Done">
            <SectionTitle
              action={
                <Button variant="ghost" size="sm" onClick={() => setShowDone(!showDone)}>
                  {showDone ? "Hide" : `Show ${done.length}`}
                </Button>
              }
            >
              Done this week
            </SectionTitle>
            {showDone && done.map((l) => <ItemCard key={l.item.id} live={l} compact />)}
          </section>
        </div>

        <aside className="space-y-3 lg:sticky lg:top-6 lg:self-start">
          <SectionTitle>Ask Wingz</SectionTitle>
          <Card className="p-4 shadow-none">
            <AskWingz />
          </Card>
          <p className="text-xs text-muted-foreground">
            Longer conversations live in{" "}
            <Link to="/wingz/chat" className="text-link underline-offset-4 hover:underline">
              Wingz chat
            </Link>
            .
          </p>
        </aside>
      </div>
    </AiPage>
  );
}
