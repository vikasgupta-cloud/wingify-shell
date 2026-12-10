// @summary Home › Business profile — what Wingz knows about the business. Admins and owners edit; others suggest.

import { Link } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { BUSINESS_PROFILE, GOAL } from "@/data/aiFirst";
import { AiPage, PlainCard, SectionTitle, WingzBadge, WingzCard } from "@/components/ai-first/parts";

export default function BusinessProfilePage() {
  return (
    <AiPage title="Business profile" subtitle="Wingz knows 8 of 10 things it needs. Admins and owners can edit; members suggest changes for approval.">
      <WingzCard>
        <WingzBadge>Still to learn (2)</WingzBadge>
        <p className="text-sm text-foreground">Who are your main competitors? · Which pages matter most for UAE shoppers?</p>
        <div className="flex gap-2">
          <Button size="sm">Answer now</Button>
          <Button size="sm" variant="ghost">
            Not now
          </Button>
        </div>
      </WingzCard>
      <PlainCard>
        <SectionTitle>What Wingz knows</SectionTitle>
        <div className="divide-y divide-border">
          {BUSINESS_PROFILE.map((f) => (
            <div key={f.label} className="flex flex-wrap items-center justify-between gap-4 py-3">
              <div className="grid flex-1 gap-1 sm:grid-cols-[180px_1fr]">
                <span className="text-sm text-muted-foreground">{f.label}</span>
                <span className="text-sm text-foreground">{f.value}</span>
              </div>
              <div className="flex items-center gap-3">
                <Badge tone="neutral" size="sm">
                  From {f.source}
                </Badge>
                <Button size="sm" variant="ghost">
                  Edit
                </Button>
              </div>
            </div>
          ))}
        </div>
      </PlainCard>
      <PlainCard>
        <SectionTitle
          action={
            <Button size="sm" variant="link" asChild>
              <Link to="/home/goals">Open Goals</Link>
            </Button>
          }
        >
          Goal this quarter
        </SectionTitle>
        <p className="text-sm text-foreground">
          {GOAL.title} {GOAL.from}% → {GOAL.target}% by {GOAL.by}. Goals are managed on the Goals page.
        </p>
      </PlainCard>
    </AiPage>
  );
}
