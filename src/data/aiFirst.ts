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

export type CaseStatus = "Needs a decision" | "Testing" | "Fix in progress" | "Watching" | "Closed";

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
};

export const CASES: Case[] = [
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
      secondary: "Create fix task",
      approver: "priya",
    },
    linkedTest: { name: "Size labels on product images", path: "/web-experiment", status: "Draft" },
    timeline: [
      { date: "2 Dec", text: "Wingz opened the case from 3 signals (recordings, heatmap, survey)" },
      { date: "3 Dec", text: "Assigned to Meera K. (owns product pages)", who: "priya" },
      { date: "7 Dec", text: "Wingz drafted a test from the case" },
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
    id: "f1",
    kind: "Result",
    title: "Carousel size-label test is ahead: +9.8% purchase conversion",
    body: "Variation B wins on mobile (+14%); desktop is flat. Average order value held, so the guardrail passed.",
    impact: "+₹2.1L / week if rolled out",
    caseId: "151",
    primary: "Review result",
    evidence: { kind: "Measured", sources: ["A/B test, 48,210 visitors, 14 days"], confidence: "high", asOf: "9 Dec, 9:00 AM" },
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
  { id: "a1", title: "Roll out size labels to everyone", askedBy: "meera", changes: "All product pages, all visitors", risk: "Medium", caseId: "151", kind: "Roll-out", check: "Test won · guardrail passed" },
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
  { id: "r1", action: "Launch surveys", level: "Act and tell me", limit: "Up to 2,000 visitors · pauses if checkout completion drops", note: "Allowed by Priya on 20 Nov after 12 approvals without changes" },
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
