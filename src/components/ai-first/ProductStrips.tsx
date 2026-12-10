// @summary Wingz inside existing product pages (P2–P10): a strip above each page with what Wingz adds there.
// The product pages themselves stay unchanged; withWingz() wraps them in the route registry.

import { useState, type ComponentType, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CaseLink, EvidenceFooter, WingzBadge, WingzCard } from "./parts";

function Strip({ title, children }: { title: string; children: ReactNode }) {
  const [hidden, setHidden] = useState(false);
  if (hidden) return null;
  return (
    <div className="px-12 pt-8">
      <WingzCard>
        <div className="flex items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <WingzBadge>Wingz</WingzBadge>
            <span className="text-sm font-medium text-foreground">{title}</span>
          </div>
          <Button size="sm" variant="ghost" onClick={() => setHidden(true)}>
            Hide
          </Button>
        </div>
        {children}
      </WingzCard>
    </div>
  );
}

export function withWingz(Page: ComponentType, StripBody: ComponentType) {
  return function WingzWrapped() {
    return (
      <>
        <StripBody />
        <Page />
      </>
    );
  };
}

const row = "flex flex-wrap items-center justify-between gap-3 rounded-md bg-background px-4 py-3";

export function WebExperimentationStrip() {
  return (
    <Strip title="3 tests worth running next, from your open cases">
      <div className="grid gap-3 md:grid-cols-3">
        {[
          ["Size labels on product images", "151", "Mobile add-to-cart −6% on product pages", "/web-experiment/review/151"],
          ["Search: show close matches", "148", "9% of searches return nothing", "/home/cases/148"],
          ["UAE: show duties in the cart", "155", "UAE exits at shipping doubled", "/home/cases/155"],
        ].map(([t, c, d, to]) => (
          <div key={t} className="space-y-2 rounded-md bg-background p-4">
            <p className="text-sm font-medium text-foreground">{t}</p>
            <p className="text-xs text-muted-foreground">
              <CaseLink id={c} /> · {d}
            </p>
            <Button size="sm" variant="outline" asChild>
              <Link to={to}>Review test draft</Link>
            </Button>
          </div>
        ))}
      </div>
      <p className="text-xs text-muted-foreground">Running campaigns: "Search no-results suggestions" is too early to call (about 6 more days). "Inline coupon validation" was rolled out on 5 Dec and is being watched until 19 Dec.</p>
    </Strip>
  );
}

export function RecordingsStrip() {
  return (
    <Strip title="Wingz watched 4,200 sessions: 3 patterns in mobile checkout this week">
      <div className="space-y-2">
        <div className={row}>
          <span className="text-sm text-foreground">Size guide opened and closed within 3 s (612 sessions)</span>
          <CaseLink id="151" />
        </div>
        <div className={row}>
          <span className="text-sm text-foreground">Payment page stays blank on Safari 17 (1,140 sessions, today)</span>
          <CaseLink id="158" />
        </div>
        <div className={row}>
          <span className="text-sm text-foreground">Rage taps on "Apply" in the UAE (88 sessions) · new, not yet a case</span>
          <Button size="sm" variant="outline">
            Open a case
          </Button>
        </div>
      </div>
      <p className="text-xs text-muted-foreground">Each recording below opens at its "Wingz moment", the second where the pattern happens.</p>
    </Strip>
  );
}

export function HeatmapsStrip() {
  return (
    <Strip title="See money, not just clicks: the website overlay">
      <p className="text-sm text-foreground">The size picker on product pages loses about ₹1.2L a week on mobile; the free-shipping offer is seen by only 28% of visitors.</p>
      <Button size="sm" className="w-fit" asChild>
        <Link to="/insights/website-overlay">Open website overlay</Link>
      </Button>
    </Strip>
  );
}

export function SurveysStrip() {
  return (
    <Strip title="Coupon trouble: complaints stopped after the 28 Nov fix">
      <div className={row}>
        <div className="space-y-1">
          <p className="text-sm text-foreground">"Coupon trouble · checkout" · launched by Wingz (survey autonomy, allowed by Priya on 20 Nov)</p>
          <p className="text-xs text-muted-foreground">Since the fix, 4 of 37 answers mention coupons (was 61%). Ending it can't be undone; answers are kept.</p>
        </div>
        <div className="flex gap-2">
          <Button size="sm" variant="outline">
            End survey on 12 Dec
          </Button>
          <Button size="sm" variant="ghost">
            Keep it running
          </Button>
        </div>
      </div>
      <div className={row}>
        <span className="text-sm text-foreground">"Size fit · product page" · drafted by Wingz from Case #151, waiting for your review</span>
        <Button size="sm" variant="outline">
          Review draft
        </Button>
      </div>
    </Strip>
  );
}

export function FlagRolloutStrip() {
  return (
    <Strip title="Roll-out guard: new-checkout-api at 25%, all guardrails healthy">
      <div className="grid gap-2 md:grid-cols-3">
        {[
          ["Checkout completion", "64.1% vs 64.3% without the flag"],
          ["Payment errors", "0.4% vs 0.4%"],
          ["Page load (p75)", "1.9 s vs 2.0 s"],
        ].map(([k, v]) => (
          <div key={k} className="rounded-md bg-background p-3">
            <p className="text-xs text-muted-foreground">{k}</p>
            <p className="text-sm text-foreground">{v}</p>
          </div>
        ))}
      </div>
      <p className="text-sm text-foreground">Safe to go to 50% on 10 Dec. If a guardrail breaks, Wingz pauses at the current stage and tells the flag owner (Kabir N.). Allowed by Priya on 20 Nov.</p>
      <EvidenceFooter evidence={{ kind: "Measured", sources: ["Feature flag events", "Analytics"], confidence: "high", asOf: "9 Dec, 9:00 AM" }} />
    </Strip>
  );
}

export function SegmentsStrip() {
  return (
    <Strip title="3 segments behave differently from everyone else">
      {[
        ["AI agent visitors", "3% of sessions, 0 purchases; already excluded from test results"],
        ["Android coupon users", "Converted 34% less before the 28 Nov fix; worth watching for 2 more weeks"],
        ["UAE mobile, first visit", "Leave at shipping 2× more than India"],
      ].map(([t, d]) => (
        <div key={t} className={row}>
          <div>
            <p className="text-sm font-medium text-foreground">{t}</p>
            <p className="text-xs text-muted-foreground">{d}</p>
          </div>
          <Button size="sm" variant="outline">
            Create segment
          </Button>
        </div>
      ))}
    </Strip>
  );
}

export function PlanStrip() {
  return (
    <Strip title="One record, two views: confident Wingz findings arrive here as observations">
      {[
        ["Mobile shoppers close the size guide within 3 s", "151", "Hypothesis drafted: size labels on images"],
        ["Payment page blank on Safari 17 since 4.13", "158", "Bug: fix task, no hypothesis needed"],
        ["UAE shoppers want duties before paying", "155", "Hypothesis drafted: duties in the cart"],
      ].map(([t, c, h]) => (
        <div key={t} className={row}>
          <div>
            <p className="text-sm text-foreground">{t}</p>
            <p className="text-xs text-muted-foreground">{h}</p>
          </div>
          <div className="flex items-center gap-2">
            <Badge tone="berry" size="sm">
              From Wingz
            </Badge>
            <CaseLink id={c} />
          </div>
        </div>
      ))}
      <p className="text-xs text-muted-foreground">Editing an observation updates its case, and the other way round. Low-confidence findings stay in Today until they firm up.</p>
    </Strip>
  );
}

export function AnalyticsStrip() {
  return (
    <Strip title="The biggest change this week: checkout payment step on Safari 17">
      <p className="text-sm text-foreground">Payment-step completion on Safari 17 fell from 71% to 12% today, after release 4.13. It's Case #158; a fix task is the recommended next step.</p>
      <div className="flex flex-wrap gap-2">
        <Button size="sm" asChild>
          <Link to="/home/cases/158">Open Case #158</Link>
        </Button>
        <Button size="sm" variant="ghost" asChild>
          <Link to="/wingz/ask?context=Checkout funnel">Ask about this report</Link>
        </Button>
      </div>
    </Strip>
  );
}
