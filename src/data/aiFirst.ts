// @summary Dummy data for the AI-first layer (Today, Cases, Approvals, Goals, Business profile,
// What Wingz has learned, Autonomy, Activity). One story: Acme Fashion, goal purchase
// conversion 2.1% → 2.3% by 31 Mar. Mirrors the Figma file "Wingify AI-first – Wireframes (D1)".

export type Evidence = {
  kind: "Measured" | "Estimated";
  sources: string[];
  confidence: "high" | "medium" | "low";
  asOf: string;
};

export type Person = { id: string; name: string; role: string; initials: string };

export const PEOPLE: Record<string, Person> = {
  priya: { id: "priya", name: "Priya S.", role: "Admin · owns checkout", initials: "PS" },
  meera: { id: "meera", name: "Meera K.", role: "Member · owns product pages", initials: "MK" },
  rahul: { id: "rahul", name: "Rahul M.", role: "Member · owns search", initials: "RM" },
  arjun: { id: "arjun", name: "Arjun M.", role: "Owner · second approver", initials: "AM" },
  kabir: { id: "kabir", name: "Kabir N.", role: "Engineering", initials: "KN" },
};

export const GOAL = {
  id: "g1",
  title: "Purchase conversion",
  from: 2.1,
  current: 2.24,
  target: 2.3,
  by: "31 Mar 2027",
  guardrail: "Average order value must not fall more than 3%",
  owner: "priya",
  secondApprover: "arjun",
  measuredLift: "+0.09 pts",
  estimatedLift: "+0.03 to +0.06 pts",
};

export type CaseStatus = "Needs a decision" | "Waiting for approval" | "Testing" | "Fix in progress" | "Watching" | "Closed";

export type CaseStep = { date: string; text: string; who?: string };

export type Case = {
  id: string;
  number: number;
  title: string;
  area: string;
  owner: string;
  status: CaseStatus;
  impact: string;
  impactKind: "risk" | "upside";
  confidence: "high" | "medium" | "low";
  opened: string;
  summary: string;
  whatHappened: string;
  evidence: { source: string; text: string }[];
  why: string[];
  evidenceFooter: Evidence;
  decision?: {
    title: string;
    body: string;
    primary: string;
    secondary?: string;
    approver: string;
  };
  linkedTest?: { name: string; path: string; status: string };
  timeline: CaseStep[];
  discussion: { who: string; when: string; text: string }[];
  /** Suggested questions with Wingz answers, for the Ask panel inside the case. */
  ask?: { q: string; a: string }[];
  /** Bug cases: what the fix task says and how Wingz verifies it. */
  fix?: { task: string; to: string; verify: string; recovered: string };
};

export const CASES: Case[] = [
  {
    id: "158",
    number: 158,
    title: "Payment page doesn't load on Safari 17 after release 4.13",
    area: "Checkout",
    owner: "priya",
    status: "Needs a decision",
    impact: "₹2.4L / week",
    impactKind: "risk",
    confidence: "high",
    opened: "Today, 9:12 AM",
    summary: "Since release 4.13 at 8:30 AM, the payment step shows a blank page on Safari 17 (iPhone and Mac). 31% of today's checkouts use Safari 17.",
    whatHappened: "Purchase conversion on Safari 17 fell from 2.3% to 0.4% within an hour of release 4.13. Other browsers are unchanged.",
    evidence: [
      { source: "Analytics", text: "Safari 17 purchase conversion 2.3% → 0.4% since 8:30 AM" },
      { source: "Recordings", text: "1,140 sessions: payment page stays blank after \"Continue to payment\"" },
      { source: "Errors", text: "\"Unexpected token\" in checkout-pay.js on Safari 17 only" },
      { source: "Release calendar", text: "Release 4.13 went out at 8:30 AM" },
    ],
    why: ["Timing matches release 4.13 to the minute", "Only Safari 17 is affected; Chrome and Firefox are normal", "A script error on the payment page explains the blank screen"],
    evidenceFooter: { kind: "Measured", sources: ["Analytics", "Recordings", "Errors", "Release calendar"], confidence: "high", asOf: "Today, 9:40 AM" },
    decision: {
      title: "Fix first: send a fix task to the checkout squad",
      body: "This is a bug, not something to test. Wingz drafted a fix task with the error, the affected browsers and 3 example recordings. It goes to Kabir N. (checkout squad) in Slack and email.",
      primary: "Create fix task",
      approver: "priya",
    },
    fix: {
      task: "Payment page blank on Safari 17 since release 4.13. Error: \"Unexpected token\" in checkout-pay.js. Affects 31% of checkouts. 3 example recordings attached.",
      to: "kabir",
      verify: "Wingz watches Safari 17 checkouts after the fix ships and confirms when conversion is back.",
      recovered: "Safari 17 purchase conversion is back to 2.2% (was 0.4%) since fix 4.13.1 at 1:10 PM.",
    },
    timeline: [{ date: "Today, 9:12 AM", text: "Wingz opened the case 42 minutes after release 4.13" }],
    discussion: [],
    ask: [
      { q: "Is it only Safari 17?", a: "Yes. Safari 17 on iPhone and Mac is affected (31% of checkouts today). Safari 16, Chrome and Firefox convert normally." },
      { q: "How much has this cost so far?", a: "About ₹38,000 since 8:30 AM, at today's traffic. If it stays broken, about ₹2.4L a week." },
      { q: "Should we roll back 4.13?", a: "Rolling back fixes it fastest, but 4.13 also contains the new returns page. Kabir's team can decide; the fix task includes both options." },
    ],
  },
  {
    id: "151",
    number: 151,
    title: "Mobile shoppers can't tell sizes apart on product pages",
    area: "Product pages",
    owner: "meera",
    status: "Needs a decision",
    impact: "₹1.2L / week",
    impactKind: "risk",
    confidence: "high",
    opened: "2 Dec",
    summary: "Mobile add-to-cart on product pages is 6% lower than desktop for the same products. 612 sessions open and close the size guide within 3 seconds.",
    whatHappened: "Since the new size selector shipped on 18 Nov, mobile add-to-cart on product pages fell from 9.1% to 8.5%. Desktop is unchanged.",
    evidence: [
      { source: "Recordings", text: "612 sessions open the size guide and close it within 3 s, then leave" },
      { source: "Heatmap", text: "Taps on size buttons without labels are 3× higher than on labelled ones" },
      { source: "Survey", text: "41 answers: \"Couldn't see which size I picked\"" },
      { source: "Analytics", text: "Mobile add-to-cart 9.1% → 8.5% since 18 Nov" },
    ],
    why: [
      "The drop starts on the day the new size selector shipped (18 Nov)",
      "Only mobile is affected; desktop shows the size name next to each button",
      "Not explained by the Diwali sale: the same pages on desktop held steady",
    ],
    evidenceFooter: { kind: "Measured", sources: ["Analytics", "Recordings", "Survey"], confidence: "high", asOf: "9 Dec, 9:00 AM" },
    decision: {
      title: "Test size labels on product images",
      body: "Wingz drafted an A/B test: show the size name on each button and under the product image on mobile. About 11 days to a result at 50/50.",
      primary: "Review test",
      approver: "priya",
    },
    linkedTest: { name: "Size labels on product images", path: "/web-experiment/review/151", status: "Draft" },
    timeline: [
      { date: "2 Dec", text: "Wingz opened the case from 3 signals (recordings, heatmap, survey)" },
      { date: "3 Dec", text: "Assigned to Meera K. (owns product pages)", who: "priya" },
      { date: "7 Dec", text: "Wingz drafted a test from the case" },
    ],
    ask: [
      { q: "Why a test and not a fix?", a: "Nothing is broken: the selector works, but shoppers can't see which size they picked. That's a design choice, so Wingz suggests testing it before changing it for everyone." },
      { q: "How long will the test take?", a: "About 11 days at 50/50 on mobile product pages, at current traffic." },
      { q: "Does this affect AI shopping agents too?", a: "Yes. 8 of 10 agent sessions stop at the size picker. Labelled sizes should help them as well; Wingz will report agents separately." },
    ],
    discussion: [
      { who: "meera", when: "7 Dec", text: "Agree this is the selector. Can we test labels before we redesign it?" },
      { who: "priya", when: "8 Dec", text: "Yes, test first. I'll approve once the pre-launch check passes." },
    ],
  },
  {
    id: "142",
    number: 142,
    title: "Coupons fail on Android after release 4.12",
    area: "Checkout",
    owner: "priya",
    status: "Watching",
    impact: "₹1.5L / week recovered",
    impactKind: "upside",
    confidence: "high",
    opened: "25 Nov",
    summary: "Valid coupon codes were rejected as \"invalid\" on Android after release 4.12. Fix 4.12.1 shipped on 28 Nov; mobile purchase conversion is back to 1.38%.",
    whatHappened: "Mobile purchase conversion fell from 1.4% to 1.25% on 25 Nov and recovered to 1.38% after the fix on 28 Nov.",
    evidence: [
      { source: "Recordings", text: "4,200 sessions: valid codes rejected as \"invalid code\" on Chrome Android" },
      { source: "Analytics", text: "Coupon users on mobile convert 34% less; no change for others" },
      { source: "Release calendar", text: "Release 4.12 went out on 25 Nov at 10:05 AM" },
    ],
    why: ["Timing matches release 4.12 to the hour", "Only sessions with a coupon entry are affected", "Confidence is high: 4 independent sources agree"],
    evidenceFooter: { kind: "Measured", sources: ["Analytics", "Recordings", "Release calendar"], confidence: "high", asOf: "9 Dec, 9:00 AM" },
    linkedTest: { name: "Inline coupon validation · checkout", path: "/web-experiment", status: "Rolled out" },
    timeline: [
      { date: "25 Nov", text: "Wingz opened the case 40 minutes after release 4.12" },
      { date: "26 Nov", text: "Fix task #318 sent to the checkout squad in Slack", who: "priya" },
      { date: "28 Nov", text: "Fix 4.12.1 verified: coupons accepted again" },
      { date: "4 Dec", text: "Follow-up test won: inline coupon validation, +9.8%" },
      { date: "5 Dec", text: "Rolled out to everyone; watching for 14 days until 19 Dec", who: "arjun" },
    ],
    discussion: [
      { who: "kabir", when: "26 Nov", text: "Confirmed: the coupon rule changed in 4.12. We ship a fix in 2 days." },
      { who: "priya", when: "26 Nov", text: "Great. Fix first, then let's test checking codes as they're typed." },
    ],
  },
  {
    id: "148",
    number: 148,
    title: "9% of searches return nothing",
    area: "Search",
    owner: "rahul",
    status: "Testing",
    impact: "₹60K / week",
    impactKind: "upside",
    confidence: "medium",
    opened: "28 Nov",
    summary: "Searches like \"kurta set\" and \"block heels\" return no results, although the products exist under other names.",
    whatHappened: "9% of searches return no results; 71% of those visitors leave within a minute.",
    evidence: [
      { source: "Analytics", text: "9% of 41,000 searches returned 0 results in the last 30 days" },
      { source: "Recordings", text: "Visitors retype the same query 2–3 times, then leave" },
    ],
    why: ["The missing terms exist as product tags but not in titles", "Same pattern in India and UAE"],
    evidenceFooter: { kind: "Estimated", sources: ["Analytics", "Recordings"], confidence: "medium", asOf: "9 Dec, 9:00 AM" },
    linkedTest: { name: "Search no-results suggestions", path: "/web-experiment", status: "Running" },
    timeline: [
      { date: "28 Nov", text: "Wingz opened the case" },
      { date: "3 Dec", text: "Rahul drafted the test in ChatGPT; Priya approved it", who: "rahul" },
    ],
    discussion: [],
  },
  {
    id: "155",
    number: 155,
    title: "UAE shoppers leave at the shipping step",
    area: "Checkout · UAE",
    owner: "priya",
    status: "Needs a decision",
    impact: "₹45K / week",
    impactKind: "risk",
    confidence: "medium",
    opened: "6 Dec",
    summary: "UAE first-time visitors leave at shipping 2× more than India. Duties are only shown after the address step.",
    whatHappened: "Shipping-step exits in the UAE rose from 22% to 41% since duties moved to the payment step on 1 Dec.",
    evidence: [
      { source: "Analytics", text: "UAE shipping-step exits 22% → 41% since 1 Dec" },
      { source: "Survey", text: "Wants a delivery date and total before paying (388 answers)" },
    ],
    why: ["Starts with the 1 Dec checkout change", "India, where duties don't apply, is unchanged"],
    evidenceFooter: { kind: "Estimated", sources: ["Analytics", "Survey"], confidence: "medium", asOf: "9 Dec, 9:00 AM" },
    decision: {
      title: "Show duties and delivery date in the cart for UAE",
      body: "Wingz suggests testing duties in the cart for UAE visitors. About 6 days to a result at current UAE traffic.",
      primary: "Review test",
      approver: "priya",
    },
    timeline: [{ date: "6 Dec", text: "Wingz opened the case from analytics and the UAE survey" }],
    discussion: [],
  },
];

export type Finding = {
  id: string;
  kind: "Problem" | "Opportunity" | "Agent visitors" | "Result";
  title: string;
  body: string;
  impact: string;
  caseId?: string;
  primary: string;
  evidence: Evidence;
};

export const TODAY_FINDINGS: Finding[] = [
  {
    id: "f0",
    kind: "Problem",
    title: "Payment page doesn't load on Safari 17 after release 4.13",
    body: "Since 8:30 AM the payment step is blank on Safari 17 (31% of checkouts). Purchase conversion there fell from 2.3% to 0.4%.",
    impact: "−₹2.4L / week",
    caseId: "158",
    primary: "Open case",
    evidence: { kind: "Measured", sources: ["Analytics", "Recordings", "Errors"], confidence: "high", asOf: "Today, 9:40 AM" },
  },
  {
    id: "f1",
    kind: "Problem",
    title: "Mobile shoppers can't tell sizes apart on product pages",
    body: "Mobile add-to-cart on product pages fell from 9.1% to 8.5% since the new size selector shipped. Wingz drafted a test.",
    impact: "−₹1.2L / week",
    caseId: "151",
    primary: "Open case",
    evidence: { kind: "Measured", sources: ["Analytics", "Recordings", "Survey"], confidence: "high", asOf: "9 Dec, 9:00 AM" },
  },
  {
    id: "f2",
    kind: "Problem",
    title: "UAE shoppers leave at the shipping step",
    body: "Exits at shipping rose from 22% to 41% since duties moved to the payment step on 1 Dec.",
    impact: "−₹45K / week",
    caseId: "155",
    primary: "Open case",
    evidence: { kind: "Estimated", sources: ["Analytics", "Survey"], confidence: "medium", asOf: "9 Dec, 9:00 AM" },
  },
  {
    id: "f3",
    kind: "Agent visitors",
    title: "AI shopping agents can't pick a size on product pages",
    body: "8 of 10 agent sessions stop at the size picker; agents bring 3% of traffic and no purchases yet.",
    impact: "−₹80K / week",
    caseId: "151",
    primary: "Open case",
    evidence: { kind: "Estimated", sources: ["Agent sessions", "Recordings"], confidence: "medium", asOf: "9 Dec, 8:40 AM" },
  },
  {
    id: "f4",
    kind: "Opportunity",
    title: "72% of visitors never see the homepage offer",
    body: "The free-shipping offer sits below the second fold; only 28% of visitors scroll that far on mobile.",
    impact: "+₹40K / week upside",
    primary: "Draft a test",
    evidence: { kind: "Estimated", sources: ["Heatmap", "Analytics"], confidence: "medium", asOf: "9 Dec, 9:00 AM" },
  },
];

/** The size-label test drafted from Case #151 (flows 6 and 8). */
export const SIZE_TEST = {
  caseId: "151",
  name: "Size labels on product images",
  hypothesis: "If we show the size name on each size button and under the product image on mobile, more shoppers will add to cart, because today they can't see which size they picked.",
  control: "Current size buttons (no labels)",
  variation: "Size name on each button + selected size under the image",
  rows: [
    ["Audience", "Mobile visitors on product pages"],
    ["Primary metric", "Purchase conversion"],
    ["Also tracked", "Add-to-cart rate · size-guide opens · AI agent sessions (reported separately)"],
    ["Guardrail", "Average order value (stop if it drops more than 3%)"],
    ["Traffic", "50 / 50 · 100% of the audience"],
    ["Expected time", "About 11 days to a confident result"],
  ] as [string, string][],
  checks: [
    "Enough traffic for a result in about 11 days",
    "No other test is running on product pages",
    "Variation renders on iOS Safari and Chrome Android",
    "Copy follows your rules: no pricing or legal text changed",
    "Guardrail metric is tracked",
    "AI agent traffic is kept out of the results",
  ],
  result: {
    headline: "Variation B wins: purchase conversion +9.8% (2.20% → 2.41%)",
    body: "The gain comes from mobile (+14%); desktop is flat. Average order value held, so the guardrail passed. Rolling out would add about ₹2.1L a week at current traffic (estimated).",
    table: [
      ["Control", "24,090", "530", "2.20%", "—", "3%"],
      ["Variation B · size labels", "24,120", "581", "2.41%", "+9.8%", "97%"],
    ] as string[][],
    segments: ["Mobile: +14% (strong). Desktop: +1% (no real change).", "India +10%, UAE +8%: similar in both markets.", "AI agent visitors: add-to-cart 0 → 4 of 10 sessions (reported separately, not in the result)."],
    evidence: { kind: "Measured", sources: ["This A/B test, 48,210 visitors, 11 days"], confidence: "high", asOf: "21 Dec, 9:00 AM" } as Evidence,
  },
};

export type Approval = {
  id: string;
  title: string;
  askedBy: string;
  changes: string;
  risk: "Low" | "Medium" | "High";
  caseId?: string;
  kind: "Test launch" | "Roll-out" | "Fix task" | "Business profile";
  check?: string;
};

export const APPROVALS: Approval[] = [
  { id: "a2", title: "Launch: UAE duties in cart", askedBy: "rahul", changes: "Cart for UAE visitors · 50% · about 6 days", risk: "Low", caseId: "155", kind: "Test launch", check: "Pre-launch check 6 of 6 pass" },
  { id: "a3", title: "Peak season: add \"Eid sale\" to the business profile", askedBy: "meera", changes: "Wingz will expect traffic changes during Eid", risk: "Low", kind: "Business profile" },
];

export type Learning = {
  id: string;
  text: string;
  source: string;
  scope: "All answers" | "This case only";
  added: string;
  by: string;
  early?: boolean;
};

export const LEARNINGS: Learning[] = [
  { id: "l1", text: "Traffic dips during announced sales are expected; don't flag them", source: "Correction in Ask", scope: "All answers", added: "12 Nov", by: "priya" },
  { id: "l2", text: "Never suggest changes to prices or legal text", source: "Rule from a dismissed suggestion", scope: "All answers", added: "14 Nov", by: "priya" },
  { id: "l3", text: "Checking coupon codes as they're typed lifts mobile checkout", source: "Test won · Case #142", scope: "All answers", added: "5 Dec", by: "wingz", early: true },
  { id: "l4", text: "Only interrupt for changes above ₹50K a week", source: "\"Less like this\" on an alert", scope: "All answers", added: "20 Nov", by: "priya" },
];

export type AutonomyRule = { id: string; action: string; level: "Suggest only" | "Act with approval" | "Act and tell me"; limit: string; note?: string };

export const AUTONOMY: AutonomyRule[] = [
  { id: "r1", action: "Launch surveys", level: "Act with approval", limit: "You approve each survey before it reaches visitors" },
  { id: "r2", action: "Launch A/B tests", level: "Act with approval", limit: "Goal owner approves; second approver for site-wide changes" },
  { id: "r3", action: "Roll out a winning test", level: "Act with approval", limit: "Goal owner approves" },
  { id: "r4", action: "Pause a test that hurts a guardrail", level: "Act and tell me", limit: "Any test, any time" },
  { id: "r5", action: "Change prices, legal text or emails to customers", level: "Suggest only", limit: "Never automatic" },
];

export type ActivityItem = { id: string; when: string; who: string; via?: string; text: string; undo?: boolean };

export const ACTIVITY: ActivityItem[] = [
  { id: "x1", when: "Today, 9:00 AM", who: "wingz", text: "Sent the daily brief to Priya in Slack (3 items)" },
  { id: "x2", when: "Yesterday, 2:40 PM", who: "wingz", text: "Paused the exit survey on /checkout: checkout completion fell 0.3 points", undo: true },
  { id: "x3", when: "8 Dec, 11:02 AM", who: "rahul", via: "ChatGPT", text: "Drafted \"Search no-results suggestions\" test" },
  { id: "x4", when: "5 Dec, 10:51 AM", who: "arjun", text: "Approved roll-out of inline coupon validation" },
  { id: "x5", when: "25 Nov, 10:45 AM", who: "wingz", text: "Launched \"Coupon trouble\" survey to 2,000 mobile visitors (survey autonomy)", undo: true },
];

export const BUSINESS_PROFILE: { label: string; value: string; source: string }[] = [
  { label: "What you sell", value: "Women's clothing, footwear and accessories", source: "Website" },
  { label: "Who buys", value: "Women 22–40, mostly on mobile", source: "Website · GA4" },
  { label: "Where", value: "India and UAE", source: "GA4" },
  { label: "Price range", value: "₹800 – ₹6,000; average order about ₹2,400", source: "Shopify" },
  { label: "Key pages", value: "Product, Cart, Checkout, Order confirmation", source: "Website" },
  { label: "Platform", value: "Shopify", source: "Website" },
  { label: "Peak seasons", value: "Diwali, end-of-season sales", source: "Website banners" },
  { label: "Brand rules", value: "Never change prices or legal text", source: "Priya · 14 Nov" },
];

export const personName = (id: string) => (id === "wingz" ? "Wingz" : PEOPLE[id]?.name ?? id);
export const caseById = (id: string) => CASES.find((c) => c.id === id);

/** Flow 2: at most one question a day, only when the answer changes rankings. */
export const WINGZ_QUESTIONS = [
  {
    id: "q-uae",
    question: "Which pages matter most for your UAE shoppers?",
    why: "UAE checkouts dropped this week. Your answer decides which UAE findings Wingz ranks first.",
    options: ["Cart and checkout", "Product pages", "Home and sale pages"],
    profileLabel: "Key pages for UAE",
  },
];

/* ---------- Flow 4: Ask ---------- */
export const ASK_SCRIPT = {
  question: "Why did revenue dip on Tuesday?",
  clarify: { prompt: "Which Tuesday do you mean?", options: ["Tuesday, 25 Nov", "Tuesday, 2 Dec"], pick: "Tuesday, 25 Nov" },
  checked: ["Analytics", "Recordings", "Release calendar", "Business profile"],
  headline: "Revenue fell 6% on Tuesday, 25 Nov. Most of it came from mobile checkout.",
  body: "Two things happened. Release 4.12 broke coupon validation on Android (Case #142, now fixed). A payment-provider outage also lasted 40 minutes that afternoon and has recovered. Compared against the post-Diwali baseline, since your Diwali sale ended 10 Nov.",
  sources: ["Analytics · revenue by device", "Recordings · 4,200 coupon errors", "Payment logs · 40 min outage"],
  evidence: { kind: "Measured", sources: ["Analytics", "Recordings", "Payment logs"], confidence: "high", asOf: "26 Nov, 9:12 AM" } as Evidence,
  followUps: ["How much did the outage cost?", "Is desktop affected at all?", "Show me sessions with the coupon error"],
  followUpAnswers: {
    "How much did the outage cost?": "About ₹22,000 in the 40 minutes, estimated from the same hour on the previous four Tuesdays.",
    "Is desktop affected at all?": "No. Desktop revenue on 25 Nov was within 1% of the baseline.",
    "Show me sessions with the coupon error": "4,200 sessions match. The first five are in Session recordings, filtered to \"coupon error\" on Android.",
  } as Record<string, string>,
};

export type WatchItem = { id: string; metric: string; scope: string; now: string; change: string; threshold: string; series: number[] };
export const WATCHLIST: WatchItem[] = [
  { id: "w1", metric: "Revenue per visitor", scope: "All traffic", now: "₹41.2", change: "−3% vs last week", threshold: "Alert if it drops more than 5% in a day", series: [44, 43, 45, 44, 42, 41, 41] },
  { id: "w2", metric: "Mobile purchase conversion", scope: "Mobile", now: "1.38%", change: "+10% since 28 Nov", threshold: "Alert if below 1.3%", series: [1.4, 1.25, 1.26, 1.3, 1.36, 1.38, 1.38] },
];

export const TEAM_ACTIVITY: { who: string; when: string; text: string; caseId?: string }[] = [
  { who: "meera", when: "Today, 10:20 AM", text: "Sent \"Size labels on product images\" for approval", caseId: "151" },
  { who: "rahul", when: "Today, 9:55 AM", text: "Asked Wingz in ChatGPT: \"Which searches return nothing?\"" },
  { who: "kabir", when: "Yesterday, 6:10 PM", text: "Replied in Slack on Case #142: fix 4.12.1 is live", caseId: "142" },
  { who: "priya", when: "Yesterday, 11:02 AM", text: "Corrected Wingz: \"Diwali dips are expected\" (all answers)" },
  { who: "wingz", when: "Yesterday, 9:00 AM", text: "Sent the daily brief to 3 people" },
];

/* ---------- Flow 9: notifications ---------- */
export const NOTIFICATION_TYPES = [
  { id: "n1", label: "Problems above your limit", channel: "Slack, right away", on: true },
  { id: "n2", label: "Test results ready", channel: "Slack, right away", on: true },
  { id: "n3", label: "Approvals waiting for you", channel: "Slack and email", on: true },
  { id: "n4", label: "Smaller changes and opportunities", channel: "Daily brief", on: true },
  { id: "n5", label: "What Wingz did on its own", channel: "Daily brief and weekly email", on: true },
  { id: "n6", label: "Teammates mention you", channel: "Slack", on: true },
];

/* ---------- Flow 11: website overlay ---------- */
export type OverlaySpot = { id: string; label: string; money: string; tone: "risk" | "upside" | "ok"; top: string; left: string; width: string; height: string; story: string[]; caseId?: string };
export const OVERLAY_SPOTS: OverlaySpot[] = [
  { id: "o1", label: "Size picker", money: "−₹1.2L / week", tone: "risk", top: "50%", left: "56%", width: "36%", height: "10%", caseId: "151", story: ["Tapped by 64% of mobile visitors; 3× more taps on unlabelled sizes", "612 sessions open the size guide and close it within 3 s", "8 of 10 AI agent sessions stop here", "Survey: \"Couldn't see which size I picked\" (41 answers)"] },
  { id: "o2", label: "Add to cart", money: "Healthy", tone: "ok", top: "64%", left: "56%", width: "36%", height: "8%", story: ["9.1% → 8.5% on mobile since 18 Nov (follows the size picker)", "No errors or rage taps on the button itself"] },
  { id: "o3", label: "Free-shipping offer", money: "+₹40K / week upside", tone: "upside", top: "84%", left: "6%", width: "88%", height: "8%", story: ["Only 28% of mobile visitors scroll this far", "Visitors who see it convert 22% more"] },
  { id: "o4", label: "Product images", money: "Healthy", tone: "ok", top: "14%", left: "6%", width: "44%", height: "62%", story: ["Most viewed element on the page; swipes on mobile are normal"] },
];

/* ---------- Flow 16: AI agent visitors ---------- */
export const AGENTS = [
  { name: "ChatGPT agent", share: "1.4%", sessions: "4,120", verified: true, outcome: "Stops at size picker (8 of 10)" },
  { name: "Perplexity Comet", share: "0.8%", sessions: "2,310", verified: true, outcome: "Reaches cart, can't apply coupons" },
  { name: "Gemini in Chrome", share: "0.5%", sessions: "1,480", verified: false, outcome: "Mostly browsing" },
  { name: "Other or unknown agents", share: "0.3%", sessions: "960", verified: false, outcome: "—" },
];
export const READINESS = [
  { check: "Products can be read without JavaScript", pass: true },
  { check: "Size and colour can be picked by an agent", pass: false },
  { check: "Prices and stock are in structured data", pass: true },
  { check: "Checkout works without a pop-up", pass: true },
  { check: "Coupon field is labelled", pass: false },
];
