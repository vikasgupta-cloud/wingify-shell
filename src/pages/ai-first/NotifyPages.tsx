// @summary Flow 9 — Wingz › Notifications (limits, daily brief, quiet hours, start page) and flow 10 — Home › Weekly review.

import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { APPROVALS, NOTIFICATION_TYPES, personName } from "@/data/aiFirst";
import { useAiFirstStore } from "@/store/aiFirst";
import { useGoal } from "@/components/ai-first/useGoal";
import { AiPage, CaseLink, PlainCard, SectionTitle, WingzBadge, WingzCard } from "@/components/ai-first/parts";

function Pick({ value, options, onChange }: { value: string; options: string[]; onChange: (v: string) => void }) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger className="w-52">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {options.map((o) => (
          <SelectItem key={o} value={o}>
            {o}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

export function NotificationsPage() {
  const notif = useAiFirstStore((s) => s.notif);
  const setNotif = useAiFirstStore((s) => s.setNotif);
  const prefs = useAiFirstStore((s) => s.notifPrefs);
  const setPrefs = useAiFirstStore((s) => s.setNotifPrefs);
  const startPage = useAiFirstStore((s) => s.startPage);
  const setStartPage = useAiFirstStore((s) => s.setStartPage);
  const log = useAiFirstStore((s) => s.log);
  const row = (label: string, hint: string, control: ReactNode) => (
    <div className="flex flex-wrap items-center justify-between gap-4 py-3">
      <div>
        <p className="text-sm text-foreground">{label}</p>
        <p className="text-xs text-muted-foreground">{hint}</p>
      </div>
      {control}
    </div>
  );
  return (
    <AiPage title="Notifications" subtitle="How and when Wingz reaches you. These settings are yours; your team's are separate.">
      <WingzCard>
        <WingzBadge>Learned from you</WingzBadge>
        <p className="text-sm text-foreground">You ignored 4 alerts under ₹50K last week and chose "Less like this". Wingz now only interrupts above {prefs.limit}; smaller changes go to the daily brief.</p>
        <div className="flex gap-2">
          <Button size="sm" variant="outline" onClick={() => setPrefs({ limit: "₹25,000 a week" })}>
            Lower the limit
          </Button>
          <Button size="sm" variant="ghost" onClick={() => setPrefs({ limit: "Any change" })}>
            Undo
          </Button>
        </div>
      </WingzCard>
      <PlainCard>
        <SectionTitle>Limits and timing</SectionTitle>
        <div className="divide-y divide-border">
          {row("Interrupt me only above", "Applies to problems and opportunities, not approvals", <Pick value={prefs.limit} options={["Any change", "₹25,000 a week", "₹50,000 a week", "₹1,00,000 a week"]} onChange={(v) => { setPrefs({ limit: v }); log(`Set alert limit to ${v}`); }} />)}
          {row("Daily brief", "Up to 5 items, ranked by your goal", <Pick value={prefs.briefTime} options={["8:00 AM", "9:00 AM", "10:00 AM", "Off"]} onChange={(v) => setPrefs({ briefTime: v })} />)}
          {row("Send to", "Email is always the fallback", <Pick value={prefs.channel} options={["Slack", "Email", "Microsoft Teams"]} onChange={(v) => setPrefs({ channel: v })} />)}
          {row("Quiet hours", "Nothing reaches you except outages", <Pick value={prefs.quiet} options={["Off", "8 PM – 8 AM", "10 PM – 7 AM"]} onChange={(v) => setPrefs({ quiet: v })} />)}
          {row("Start page", "Where Wingify opens for you", <Pick value={startPage === "today" ? "Today" : "Dashboard"} options={["Today", "Dashboard"]} onChange={(v) => setStartPage(v === "Today" ? "today" : "dashboard")} />)}
        </div>
      </PlainCard>
      <PlainCard>
        <SectionTitle>What reaches you</SectionTitle>
        <div className="divide-y divide-border">
          {NOTIFICATION_TYPES.map((n) => row(n.label, n.channel, <Switch checked={notif[n.id] ?? n.on} onCheckedChange={(v) => setNotif(n.id, v)} />))}
        </div>
      </PlainCard>
      <PlainCard>
        <SectionTitle>Daily brief preview · {prefs.briefTime} in {prefs.channel}</SectionTitle>
        <ul className="space-y-2 text-sm text-foreground">
          <li>1. Payment page broken on Safari 17 (−₹2.4L / week) · <CaseLink id="158" /></li>
          <li>2. Bounce rate on /sale up 4% (below your limit, so it waited for the brief)</li>
          <li>3. Wingz held back 1 alert during your sale (rule: sale dips are expected)</li>
        </ul>
      </PlainCard>
    </AiPage>
  );
}

export function WeeklyReviewPage() {
  const GOAL = useGoal();
  const decisions = useAiFirstStore((s) => s.approvals);
  const decide = useAiFirstStore((s) => s.decideApproval);
  const waiting = APPROVALS.filter((a) => !decisions[a.id]);
  return (
    <AiPage title="Weekly review" subtitle="Week of 1–7 Dec · also sent by email every Monday at 9 AM to admins and owners.">
      <div className="grid gap-4 md:grid-cols-3">
        <PlainCard>
          <p className="text-xs text-muted-foreground">Goal · {GOAL.title}</p>
          <p className="text-2xl font-semibold text-foreground">{GOAL.current}%</p>
          <p className="text-xs text-muted-foreground">
            +0.06 pts this week · target {GOAL.target}% by {GOAL.by}
          </p>
        </PlainCard>
        <PlainCard>
          <p className="text-xs text-muted-foreground">Measured from tests</p>
          <p className="text-2xl font-semibold text-foreground">+₹1.5L / week</p>
          <p className="text-xs text-muted-foreground">Inline coupon validation, rolled out 5 Dec</p>
        </PlainCard>
        <PlainCard>
          <p className="text-xs text-muted-foreground">Estimated from fixes</p>
          <p className="text-2xl font-semibold text-foreground">₹0.9–1.3L / week</p>
          <p className="text-xs text-muted-foreground">Coupon fix 4.12.1 · shown as a range</p>
        </PlainCard>
      </div>
      <PlainCard>
        <SectionTitle>What Wingz did on its own (3)</SectionTitle>
        <ul className="space-y-1 text-sm text-foreground">
          <li>• Launched the "Coupon trouble" survey to 2,000 mobile visitors (survey autonomy)</li>
          <li>• Paused the exit survey on /checkout when checkout completion dipped</li>
          <li>• Held back 4 alerts below your ₹50K limit and put them in the daily brief</li>
        </ul>
        <Button size="sm" variant="link" asChild>
          <Link to="/wingz/activity">See all in Activity</Link>
        </Button>
      </PlainCard>
      <div className="space-y-3">
        <SectionTitle>Decisions waiting ({waiting.length})</SectionTitle>
        {waiting.length === 0 && (
          <PlainCard>
            <Badge tone="green">All clear</Badge>
            <p className="text-sm text-foreground">Nothing is waiting for you this week.</p>
            <Button size="sm" variant="ghost" className="w-fit">
              Undo last decision
            </Button>
          </PlainCard>
        )}
        {waiting.map((a) => (
          <WingzCard key={a.id}>
            <p className="text-sm font-medium text-foreground">{a.title}</p>
            <p className="text-xs text-muted-foreground">
              Asked by {personName(a.askedBy)} · {a.changes}
            </p>
            <div className="flex gap-2">
              <Button size="sm" onClick={() => decide(a.id, "approved")}>
                Approve
              </Button>
              <Button size="sm" variant="ghost" onClick={() => decide(a.id, "declined")}>
                Decline
              </Button>
            </div>
          </WingzCard>
        ))}
      </div>
    </AiPage>
  );
}
