// @summary Prototype guide (/prototype): every flow with where to start and what to click; edge states and mobile gallery.

import type { ReactNode } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useAiFirstStore } from "@/store/aiFirst";
import { EvidenceFooter, WingzBadge } from "@/components/ai-first/parts";

const FLOWS: [string, string, string, string][] = [
  ["1", "Onboarding", "/welcome", "Welcome → Continue Setup → Get Started › Set up Wingz (4 tasks) → See what Wingz found → Today in day-one mode → Demo: 3 days later."],
  ["2", "Business context", "/home/today", "Answer the Wingz question on Today → Business profile: edit a line, Answer now, owners by area → approve Meera's suggestion in Approvals → dismiss a finding as \"Against our brand rules\"."],
  ["3", "Finding to decision (fix)", "/home/today", "Open the Safari 17 payment case → Ask about this case → Create fix task → Demo: fix ships → Close case."],
  ["4", "Ask from anywhere", "/wingz/ask", "Ask \"Why did revenue dip on Tuesday?\" → pick the Tuesday → Pin chart → Not quite right (choose the scope) → Watchlist → Demo: a watched metric moves."],
  ["5", "Collaborate on a case", "/home/cases/151", "Write a comment with @Meera or @Wingz. A Slack reply also lands here (flow 7)."],
  ["6", "Approve and launch a test", "/home/cases/151", "Review test → Send for approval → Approvals → Approve → the test is live."],
  ["7", "Act on a Slack alert", "/prototype/slack", "Ask why in the thread → Create fix task → Demo: Kabir replies → Open in Wingify (case shows the fix in progress and the reply)."],
  ["8", "Test result to closed case", "/home/cases/151", "After flow 6: Demo: 11 days later → Review result → Roll out → Demo: 14 days later → learning saved."],
  ["9", "Tune notifications", "/wingz/notifications", "Change the alert limit, daily brief time, quiet hours, start page; see the daily brief preview."],
  ["10", "Weekly review", "/home/weekly-review", "Goal progress, measured vs estimated, what Wingz did on its own, approve what's waiting until All clear."],
  ["11", "Website overlay", "/insights/website-overlay", "Click an element for its story; switch People / AI agents; Ask about this element."],
  ["12", "Set a goal", "/home/goals", "Edit goal (target, guardrail, second approver) → Goal saved; New goal."],
  ["13", "Wingz acts on its own, with undo", "/wingz/autonomy", "Allow with limits → Demo: Wingz launches a survey → Activity → Undo."],
  ["14", "Connect an AI assistant", "/wingz/ai-access", "Connect an assistant → consent (90 days, data stays) → ChatGPT connected for Rahul."],
  ["15", "Wingify inside ChatGPT", "/prototype/chatgpt", "Send twice: answer card, then a test draft → Send for approval → Approvals in Wingify. Toggle plain text for assistants without cards."],
  ["16", "AI agent visitors", "/insights/ai-agents", "Create fix task → Demo: the fix ships → before and after, readiness 4 of 5."],
];

export function PrototypeGuidePage() {
  const reset = useAiFirstStore((s) => s.reset);
  const navigate = useNavigate();
  return (
    <div className="min-h-screen bg-background px-6 py-12">
      <div className="mx-auto max-w-5xl space-y-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-2">
            <h1 className="font-title text-3xl font-semibold tracking-tight text-foreground">Wingify AI-first · prototype guide</h1>
            <p className="text-sm text-muted-foreground">16 flows from the Figma file, on dummy data for Acme Fashion. "Demo:" buttons stand in for time passing. Progress is saved in this browser.</p>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                reset();
                navigate("/welcome");
              }}
            >
              Reset and start at sign-up
            </Button>
            <Button size="sm" asChild>
              <Link to="/home/today">Open the app</Link>
            </Button>
          </div>
        </div>
        <Card className="divide-y divide-border shadow-none">
          {FLOWS.map(([n, name, to, how]) => (
            <div key={n} className="grid gap-3 px-5 py-4 sm:grid-cols-[40px_220px_1fr_auto] sm:items-center">
              <span className="text-sm text-muted-foreground">{n}</span>
              <span className="text-sm font-medium text-foreground">{name}</span>
              <span className="text-sm text-muted-foreground">{how}</span>
              <Button size="sm" variant="outline" asChild>
                <Link to={to}>Start</Link>
              </Button>
            </div>
          ))}
        </Card>
        <div className="flex flex-wrap gap-3">
          <Button variant="outline" size="sm" asChild>
            <Link to="/prototype/edge-states">Edge states and mobile</Link>
          </Button>
          <Button variant="ghost" size="sm" asChild>
            <Link to="/home/dashboard">Classic Dashboard with the Today card</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}

function State({ id, title, when, children }: { id: string; title: string; when: string; children: ReactNode }) {
  return (
    <div className="space-y-2">
      <p className="text-sm font-medium text-foreground">
        {id} · {title}
      </p>
      <p className="text-xs text-muted-foreground">When: {when}</p>
      <Card className="space-y-3 p-5 shadow-none">{children}</Card>
    </div>
  );
}
const ai = "space-y-2 rounded-md bg-highlight-bg p-4";

export function EdgeStatesPage() {
  return (
    <div className="min-h-screen bg-background px-6 py-12">
      <div className="mx-auto max-w-6xl space-y-10">
        <div className="flex items-end justify-between gap-4">
          <div className="space-y-2">
            <h1 className="font-title text-3xl font-semibold tracking-tight text-foreground">Edge states and mobile</h1>
            <p className="text-sm text-muted-foreground">What every flow shows when something is missing, uncertain, wrong or small-screen.</p>
          </div>
          <Button size="sm" variant="ghost" asChild>
            <Link to="/prototype">Back to prototype guide</Link>
          </Button>
        </div>
        <div className="grid gap-8 md:grid-cols-2 xl:grid-cols-3">
          <State id="E1" title="No site-scan permission" when="the owner unticks the site scan">
            <p className="text-sm font-medium text-foreground">Tell Wingz about your business</p>
            <p className="text-sm text-muted-foreground">First findings use GA4 and industry benchmarks. You can allow the scan later.</p>
            <EvidenceFooter evidence={{ kind: "Estimated", sources: ["GA4", "Benchmarks"], confidence: "medium", asOf: "today" }} />
          </State>
          <State id="E2" title="Not enough data yet" when="a new site or low traffic">
            <Badge tone="ocean">Wingz is still learning</Badge>
            <p className="text-sm text-foreground">1,240 of 5,000 sessions (or 210 of 500 recordings). Around Saturday, 12 Dec.</p>
          </State>
          <State id="E3" title="Low-confidence finding" when="small sample or one source">
            <div className={ai}>
              <Badge tone="amber">Low confidence</Badge>
              <p className="text-sm text-foreground">Wishlist button may reduce add-to-cart on mobile. Based on 312 sessions; Wingz keeps watching until 2,000.</p>
              <Button size="sm" variant="outline">
                Keep watching
              </Button>
            </div>
          </State>
          <State id="E4" title="This finding was wrong" when="⋯ menu or thumbs-down">
            <p className="text-sm text-foreground">What was wrong? · Apply to all findings like this, or only this one.</p>
            <p className="text-xs text-muted-foreground">Saved in What Wingz has learned; removable.</p>
          </State>
          <State id="E5" title="Wingz can't answer" when="the data isn't connected">
            <div className={ai}>
              <WingzBadge />
              <p className="text-sm text-foreground">I can't answer this yet: refunds are in Shopify and Wingify receives orders only.</p>
              <Button size="sm" variant="outline">
                Ask an admin to turn it on
              </Button>
            </div>
          </State>
          <State id="E6" title="Slack not connected" when="no Slack in the workspace">
            <p className="text-sm text-foreground">The same alert by email, with "Review in Wingify". Nothing is approved from email without signing in.</p>
          </State>
          <State id="E7" title="Assistant without cards" when="a text-only assistant">
            <p className="text-sm text-foreground">Same answer and evidence as plain text, actions as links. See the plain-text switch in the ChatGPT mock.</p>
          </State>
          <State id="E8" title="Data source stopped syncing" when="GA4, Shopify or Segment fails">
            <Badge tone="cherry">GA4 stopped syncing</Badge>
            <p className="text-sm text-foreground">3 findings since 6:12 AM may be incomplete and are marked on Today.</p>
            <Button size="sm">Reconnect GA4</Button>
          </State>
          <State id="E9" title="Nothing needs you" when="no open decisions">
            <Badge tone="green">All clear</Badge>
            <p className="text-sm text-foreground">Wingz checked 14 pages, 3 funnels and 2 tests at 9:00 AM. Next check at 1:00 PM.</p>
          </State>
          <State id="E10" title="Can't be undone" when="sending a survey, emailing customers, deleting">
            <Badge tone="amber">Can't undo</Badge>
            <p className="text-sm text-foreground">Send the size survey to 2,000 mobile visitors?</p>
            <Button size="sm">Send survey</Button>
          </State>
          <State id="E11" title="Not allowed to approve" when="a member opens a decision">
            <Badge tone="ocean">Needs Priya S. or Arjun M.</Badge>
            <Button size="sm">Ask Priya to approve</Button>
          </State>
          <State id="E12" title="Wingz acted and it went wrong" when="an autonomous action hurts a metric">
            <div className={ai}>
              <Badge tone="cherry">Wingz stopped its own action</Badge>
              <p className="text-sm text-foreground">Paused the exit survey on /checkout: completion fell 0.3 points. Survey autonomy is paused until you turn it back on.</p>
            </div>
          </State>
        </div>
        <div className="space-y-4">
          <h2 className="text-lg font-semibold text-foreground">Mobile</h2>
          <div className="flex flex-wrap gap-8">
            {[
              ["Alert with actions", ["Case #158 · checkout", "Payment page broken on Safari 17", "−₹2.4L / week · measured"], ["Create fix task", "Assign to someone", "Open on desktop later"]],
              ["Approvals", ["Approvals (2)", "Launch: size labels · Meera K.", "UAE duties in cart · Rahul M."], ["Approve", "Review"]],
              ["Daily brief", ["Good morning, Priya", "Payment page broken on Safari 17", "Bounce on /sale up 4% (below limit)", "Wingz held back 1 alert"], ["Open Today"]],
            ].map(([title, lines, btns]) => (
              <div key={String(title)} className="space-y-2">
                <p className="text-sm font-medium text-foreground">{String(title)}</p>
                <div className="h-[560px] w-[300px] space-y-3 overflow-hidden rounded-[28px] border-8 border-foreground/80 bg-background p-4">
                  {(lines as string[]).map((l, i) => (
                    <p key={l} className={i === 0 ? "text-xs text-muted-foreground" : i === 1 ? "text-sm font-semibold text-foreground" : "rounded-md bg-highlight-bg p-3 text-sm text-foreground"}>
                      {l}
                    </p>
                  ))}
                  {(btns as string[]).map((b, i) => (
                    <Button key={b} size="sm" className="w-full" variant={i === 0 ? "default" : "outline"}>
                      {b}
                    </Button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
