// @summary Dummy data for the AI-first Wingify prototype (Acme Fashion).
// Model: Wingz does the work and brings each piece of work to one decision. An "item" moves through
// steps: Needs you (one question, one tap) → Wingz is on it → Done. Wingz verifies and closes on its own.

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
  kabir: { id: "kabir", name: "Kabir N.", role: "Engineering · checkout squad", initials: "KN" },
};
export const personName = (id: string) => (id === "wingz" ? "Wingz" : PEOPLE[id]?.name ?? id);

export const GOAL = {
  title: "Purchase conversion",
  from: 2.1,
  current: 2.24,
  target: 2.3,
  by: "31 Mar 2027",
  guardrail: "Average order value must not fall more than 3%",
  owner: "priya",
  secondApprover: "arjun",
  measured: "+0.09 pts from tests",
  estimated: "+0.03 to +0.06 pts from fixes (a range, never added to measured)",
  suggestedBy: "Suggested by Wingz from GA4 and fashion stores of your size (2.2–2.6%)",
};

/* ---------------- Items ---------------- */

export type ItemState = "needs" | "onit" | "done";

export type Option = {
  label: string;
  next: number | "dismiss";
  primary?: boolean;
  log?: string;
  effect?: "answerUae";
};

export type Step = {
  state: ItemState;
  headline: string;
  body: string;
  /** The one decision Wingz needs from you. */
  question?: string;
  options?: Option[];
  /** Stands in for time passing in the prototype. */
  demo?: { label: string; next: number; log?: string };
  /** Wingz started this on its own; it can be undone. */
  undo?: boolean;
  history?: string;
  evidence?: Evidence;
};

export type Item = {
  id: string;
  kind: "Bug" | "Test" | "Question" | "Survey" | "Result" | "Wingz acted";
  area: string;
  owner: string;
  impact?: string;
  /** Only shown once something else has happened (e.g. drafted in ChatGPT). */
  requires?: "chatgptDraft";
  steps: Step[];
  why?: { source: string; text: string }[];
  plan?: { label: string; rows: [string, string][] };
  ask?: { q: string; a: string }[];
};

const measured = (sources: string[], asOf: string): Evidence => ({ kind: "Measured", sources, confidence: "high", asOf });
const estimated = (sources: string[], asOf: string): Evidence => ({ kind: "Estimated", sources, confidence: "medium", asOf });

export const ITEMS: Item[] = [
  {
    id: "safari",
    kind: "Bug",
    area: "Checkout",
    owner: "priya",
    impact: "−₹2.4L / week",
    why: [
      { source: "Analytics", text: "Safari 17 purchase conversion 2.3% → 0.4% since 8:30 AM; other browsers unchanged" },
      { source: "Recordings", text: "1,140 sessions: the payment page stays blank after \"Continue to payment\"" },
      { source: "Errors", text: "\"Unexpected token\" in checkout-pay.js, Safari 17 only" },
      { source: "Release calendar", text: "Release 4.13 went out at 8:30 AM" },
    ],
    plan: {
      label: "Fix task Wingz drafted",
      rows: [
        ["To", "Kabir N. · checkout squad · Slack and email"],
        ["What", "Payment page blank on Safari 17 since 4.13. Error in checkout-pay.js. 31% of checkouts affected."],
        ["Attached", "The error, affected browsers, 3 example recordings"],
        ["Then", "Wingz checks Safari 17 checkouts after the fix ships and closes this itself"],
      ],
    },
    ask: [
      { q: "Is it only Safari 17?", a: "Yes. Safari 17 on iPhone and Mac (31% of checkouts today). Safari 16, Chrome and Firefox convert normally." },
      { q: "How much has this cost so far?", a: "About ₹38,000 since 8:30 AM at today's traffic. If it stays broken, about ₹2.4L a week." },
      { q: "Should we roll back instead?", a: "Rolling back is fastest, but 4.13 also has the new returns page. The fix task gives Kabir both options." },
    ],
    steps: [
      {
        state: "needs",
        headline: "Payment page is blank on Safari 17 since release 4.13",
        body: "31% of today's checkouts use Safari 17, and purchase conversion there fell from 2.3% to 0.4%. It's a bug, so I drafted a fix task for Kabir with the error and 3 recordings.",
        question: "Send the fix task to Kabir?",
        options: [
          { label: "Send to Kabir", primary: true, next: 1, log: "Sent the Safari fix task to Kabir N. in Slack and email" },
          { label: "Ask for a rollback", next: 1, log: "Asked Kabir N. to roll back release 4.13" },
          { label: "Not now", next: "dismiss" },
        ],
        evidence: measured(["Analytics", "Recordings", "Errors", "Release calendar"], "Today, 9:40 AM"),
      },
      {
        state: "onit",
        headline: "Kabir is fixing the Safari payment page",
        body: "Sent in Slack and email at 9:48 AM. I'm watching Safari 17 checkouts and will close this myself once a fix works.",
        history: "You sent the fix task to Kabir",
        demo: { label: "fix 4.13.1 ships at 1:10 PM", next: 2, log: "Verified fix 4.13.1: Safari 17 checkouts back to 2.2%" },
      },
      {
        state: "done",
        headline: "Fixed: Safari 17 checkouts are back to 2.2%",
        body: "Broken for 4 h 40 min, about ₹38,000 lost. I verified fix 4.13.1 and closed this. I'll reopen it if the problem comes back.",
        history: "Fix 4.13.1 shipped; Wingz verified it and closed the item",
        evidence: measured(["Analytics", "Errors"], "Today, 1:40 PM"),
      },
    ],
  },
  {
    id: "uae-question",
    kind: "Question",
    area: "Checkout · UAE",
    owner: "priya",
    steps: [
      {
        state: "needs",
        headline: "Which pages matter most for your UAE shoppers?",
        body: "UAE checkouts dropped this week. Your answer decides which UAE work I put first. (At most one question a day.)",
        question: "Pick one",
        options: [
          { label: "Cart and checkout", primary: true, next: 1, effect: "answerUae", log: "Answered Wingz: cart and checkout matter most for UAE" },
          { label: "Product pages", next: 1, effect: "answerUae", log: "Answered Wingz: product pages matter most for UAE" },
          { label: "Home and sale pages", next: 1, effect: "answerUae", log: "Answered Wingz: home and sale pages matter most for UAE" },
        ],
      },
      { state: "done", headline: "Noted for UAE shoppers", body: "Saved to your playbook. UAE work is re-ranked.", history: "You answered Wingz's question" },
    ],
  },
  {
    id: "sizes",
    kind: "Test",
    area: "Product pages",
    owner: "meera",
    impact: "−₹1.2L / week",
    why: [
      { source: "Analytics", text: "Mobile add-to-cart on product pages 9.1% → 8.5% since the new size selector (18 Nov)" },
      { source: "Recordings", text: "612 sessions open the size guide and close it within 3 s, then leave" },
      { source: "Heatmap", text: "3× more taps on size buttons without labels" },
      { source: "AI agents", text: "8 of 10 shopping-agent sessions stop at the size picker" },
    ],
    plan: {
      label: "Test Wingz drafted",
      rows: [
        ["Change", "Size name on each button, and the selected size under the image (mobile)"],
        ["Audience", "Mobile visitors on product pages · 50/50"],
        ["Measures", "Purchase conversion · guardrail: average order value"],
        ["Pre-launch check", "6 of 6 pass (traffic, no overlap, renders on iOS and Android, brand rules, guardrail tracked, agents excluded)"],
        ["Time", "About 11 days"],
      ],
    },
    ask: [
      { q: "Why a test and not a fix?", a: "Nothing is broken: shoppers just can't see which size they picked. That's a design choice, so it's worth testing before changing it for everyone." },
      { q: "Does this help AI shopping agents too?", a: "Yes. Labelled sizes are readable by agents; today 8 of 10 stop at the picker. I'll report agents separately from people." },
    ],
    steps: [
      {
        state: "needs",
        headline: "Mobile shoppers can't tell sizes apart on product pages",
        body: "Mobile add-to-cart fell from 9.1% to 8.5% since the new size selector shipped. I drafted a test with size labels; the pre-launch check passed 6 of 6 and it needs about 11 days.",
        question: "Launch the size-label test?",
        options: [
          { label: "Launch test", primary: true, next: 1, log: "Launched the size-label test on 50% of mobile visitors" },
          { label: "Not now", next: "dismiss" },
        ],
        evidence: measured(["Analytics", "Recordings", "Heatmap"], "9 Dec, 9:00 AM"),
      },
      {
        state: "onit",
        headline: "Testing size labels · day 1 of about 11",
        body: "On 50% of mobile visitors. I'll stop it myself if average order value drops more than 3%, and come back when there's a result.",
        history: "You launched the test",
        demo: { label: "11 days later", next: 2, log: "Size-label test reached a result: +9.8%" },
      },
      {
        state: "needs",
        headline: "Size labels won: +9.8% purchase conversion",
        body: "Mobile +14%, desktop flat. Average order value held, so the guardrail passed. Rolling out adds about ₹2.1L a week (estimated).",
        question: "Roll it out?",
        options: [
          { label: "Roll out to everyone", primary: true, next: 3, log: "Rolled out size labels to everyone" },
          { label: "Mobile only", next: 3, log: "Rolled out size labels on mobile" },
          { label: "Keep testing", next: 1 },
        ],
        history: "The test won",
        evidence: measured(["A/B test, 48,210 visitors, 11 days"], "21 Dec, 9:00 AM"),
      },
      {
        state: "onit",
        headline: "Size labels are live · watching for 14 days",
        body: "I'll close this on 4 Jan if purchase conversion and order value hold, and offer to roll back if either drops.",
        history: "You rolled it out",
        demo: { label: "14 days later", next: 4, log: "Closed the size-label work after a 14-day watch; saved the learning" },
      },
      {
        state: "done",
        headline: "Size labels: won and rolled out",
        body: "Measured +9.8% purchase conversion on mobile product pages. Saved as an early learning in your playbook (from one test).",
        history: "14 days with no drop; Wingz closed it",
        evidence: measured(["A/B test", "Analytics"], "4 Jan"),
      },
    ],
  },
  {
    id: "uae",
    kind: "Survey",
    area: "Checkout · UAE",
    owner: "priya",
    impact: "−₹45K / week",
    why: [
      { source: "Analytics", text: "UAE exits at the shipping step 22% → 41% since duties moved to payment (1 Dec)" },
      { source: "Comparison", text: "India, where duties don't apply, is unchanged" },
    ],
    steps: [
      {
        state: "onit",
        headline: "Asking UAE shoppers why they leave at shipping",
        body: "UAE exits at shipping doubled since 1 Dec. Your playbook lets me run surveys up to 2,000 visitors, so I launched one. I'll come back with a test idea.",
        undo: true,
        demo: { label: "2 days later", next: 1, log: "UAE survey: 61% want duties and delivery date before paying" },
        evidence: estimated(["Analytics"], "9 Dec, 9:00 AM"),
      },
      {
        state: "needs",
        headline: "UAE shoppers want the total before paying",
        body: "61% of 388 answers ask for duties and a delivery date in the cart. I drafted a test for UAE visitors; it needs about 6 days.",
        question: "Launch the UAE duties test?",
        options: [
          { label: "Launch test", primary: true, next: 2, log: "Launched the UAE duties-in-cart test" },
          { label: "Not now", next: "dismiss" },
        ],
        history: "The survey came back",
        evidence: estimated(["Survey (388 answers)", "Analytics"], "11 Dec"),
      },
      { state: "onit", headline: "Testing duties in the cart for UAE · day 1 of about 6", body: "I'll come back with the result.", history: "You launched the test" },
    ],
  },
  {
    id: "search",
    kind: "Test",
    area: "Search",
    owner: "rahul",
    impact: "+₹60K / week",
    requires: "chatgptDraft",
    steps: [
      {
        state: "needs",
        headline: "Launch \"Search: show close matches\"?",
        body: "Rahul drafted this in ChatGPT: 9% of searches return nothing (\"kurta set\", \"block heels\"). Pre-launch check passed; about 9 days.",
        question: "Launch it?",
        options: [
          { label: "Launch test", primary: true, next: 1, log: "Launched Rahul's search test (drafted in ChatGPT)" },
          { label: "Not now", next: "dismiss" },
        ],
      },
      { state: "onit", headline: "Testing close matches in search · day 1 of about 9", body: "Drafted by Rahul in ChatGPT, approved by you.", history: "You launched it" },
    ],
  },
  {
    id: "survey-paused",
    kind: "Wingz acted",
    area: "Checkout",
    owner: "wingz",
    steps: [
      {
        state: "done",
        headline: "I paused the exit survey on /checkout",
        body: "Checkout completion fell 0.3 points in the hour after it started. Survey autonomy stays on; tell me if I should be stricter.",
        undo: true,
      },
    ],
  },
  {
    id: "coupons",
    kind: "Result",
    area: "Checkout",
    owner: "priya",
    steps: [
      {
        state: "done",
        headline: "Coupons fixed, and inline validation rolled out",
        body: "+₹1.5L a week measured. Closed on 5 Dec after a 14-day watch.",
        evidence: measured(["A/B test", "Analytics"], "5 Dec"),
      },
    ],
  },
];

/* ---------------- Ask Wingz ---------------- */

export const CHAT: { q: string; a: string; evidence?: Evidence; pin?: string; link?: [string, string] }[] = [
  {
    q: "Why did revenue dip on Tuesday?",
    a: "I took this to mean Tuesday 25 Nov (tell me if you meant 2 Dec). Revenue fell 6%, mostly mobile checkout: release 4.12 broke coupons on Android (fixed since), and a 40-minute payment-provider outage that afternoon. Compared against the post-Diwali baseline.",
    evidence: measured(["Analytics", "Recordings", "Payment logs"], "26 Nov, 9:12 AM"),
    pin: "Revenue by device",
  },
  {
    q: "What did you do on your own this week?",
    a: "Three things: launched a survey to UAE shoppers (within your 2,000-visitor limit), paused the /checkout exit survey when completion dipped, and held back 4 small alerts for your daily brief. Each can be undone from Home.",
  },
  {
    q: "How are we doing on the goal?",
    a: "Purchase conversion is 2.24%, 70% of the way from 2.1% to 2.3%. +0.09 pts is measured from tests; fixes add an estimated +0.03 to +0.06. On track for 31 Mar if the size-label test wins.",
    evidence: measured(["Analytics", "A/B tests"], "Today, 9:00 AM"),
    pin: "Purchase conversion vs goal",
  },
  {
    q: "Which page loses the most money on mobile?",
    a: "Product pages: the size picker costs about ₹1.2L a week on mobile. It's waiting for you on Home as a test ready to launch.",
    link: ["Open the website overlay", "/insights/website-overlay"],
  },
];

/* ---------------- Playbook ---------------- */

export const BUSINESS_PROFILE: { label: string; value: string; source: string }[] = [
  { label: "What you sell", value: "Women's clothing, footwear and accessories", source: "your website" },
  { label: "Who buys", value: "Women 22–40, mostly on mobile", source: "your website, GA4" },
  { label: "Where", value: "India and UAE", source: "GA4" },
  { label: "Price range", value: "₹800 – ₹6,000; average order about ₹2,400", source: "Shopify" },
  { label: "Key pages", value: "Product, Cart, Checkout, Order confirmation", source: "your website" },
  { label: "Platform", value: "Shopify", source: "your website" },
  { label: "Peak seasons", value: "Diwali, end-of-season sales", source: "your banners" },
];

export const RULES: { id: string; text: string; from: string; early?: boolean }[] = [
  { id: "r-sale", text: "Traffic dips during announced sales are expected; don't flag them", from: "Your correction, 12 Nov" },
  { id: "r-brand", text: "Never suggest changes to prices or legal text", from: "Dismissed suggestion, 14 Nov" },
  { id: "r-limit", text: "Only interrupt for changes above ₹50K a week", from: "\"Less like this\" on an alert, 20 Nov" },
  { id: "r-coupon", text: "Checking coupon codes as they're typed lifts mobile checkout", from: "Test won, 5 Dec", early: true },
];

export type AutonomyLevel = "On its own" | "Ask me" | "Never";
export const AUTONOMY: { id: string; action: string; level: AutonomyLevel; limit?: string }[] = [
  { id: "a-survey", action: "Launch surveys", level: "On its own", limit: "Up to 2,000 visitors; pauses if checkout completion drops" },
  { id: "a-pause", action: "Pause a test that hurts a guardrail", level: "On its own" },
  { id: "a-close", action: "Close work once a fix is verified", level: "On its own" },
  { id: "a-hold", action: "Hold back small alerts for the daily brief", level: "On its own" },
  { id: "a-launch", action: "Launch A/B tests", level: "Ask me", limit: "Arjun is asked too for site-wide changes" },
  { id: "a-rollout", action: "Roll out a winning test", level: "Ask me" },
  { id: "a-legal", action: "Change prices, legal text or emails to customers", level: "Never" },
];

/* ---------------- Behavior Analytics: overlay and agents ---------------- */

export type OverlaySpot = { id: string; label: string; money: string; tone: "risk" | "upside" | "ok"; top: string; left: string; width: string; height: string; story: string[]; itemId?: string };
export const OVERLAY_SPOTS: OverlaySpot[] = [
  { id: "o1", label: "Size picker", money: "−₹1.2L / week", tone: "risk", top: "50%", left: "56%", width: "36%", height: "10%", itemId: "sizes", story: ["Tapped by 64% of mobile visitors; 3× more taps on unlabelled sizes", "612 sessions open the size guide and close it within 3 s", "8 of 10 AI agent sessions stop here", "Survey: \"Couldn't see which size I picked\" (41 answers)"] },
  { id: "o2", label: "Add to cart", money: "Healthy", tone: "ok", top: "64%", left: "56%", width: "36%", height: "8%", story: ["9.1% → 8.5% on mobile since 18 Nov (follows the size picker)", "No errors or rage taps on the button itself"] },
  { id: "o3", label: "Free-shipping offer", money: "+₹40K / week upside", tone: "upside", top: "84%", left: "6%", width: "88%", height: "8%", story: ["Only 28% of mobile visitors scroll this far", "Visitors who see it convert 22% more"] },
  { id: "o4", label: "Product images", money: "Healthy", tone: "ok", top: "14%", left: "6%", width: "44%", height: "62%", story: ["Most viewed element on the page; swipes on mobile are normal"] },
];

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

export const itemById = (id: string) => ITEMS.find((i) => i.id === id);
