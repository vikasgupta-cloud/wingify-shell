// @summary Today card on the classic Dashboard: what needs you, one click into Today, and the start-page choice.

import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { TODAY_FINDINGS } from "@/data/aiFirst";
import { useAiFirstStore } from "@/store/aiFirst";
import { WingzBadge, WingzCard } from "./parts";

export default function TodayCard() {
  const startPage = useAiFirstStore((s) => s.startPage);
  const setStartPage = useAiFirstStore((s) => s.setStartPage);
  const dismissed = useAiFirstStore((s) => s.dismissedFindings);
  const items = TODAY_FINDINGS.filter((f) => !dismissed[f.id]).slice(0, 3);
  return (
    <WingzCard>
      <div className="flex flex-wrap items-center gap-3">
        <WingzBadge>Wingz · Today</WingzBadge>
        <span className="text-sm font-medium text-foreground">{items.length} things need you this morning</span>
      </div>
      <ul className="list-disc space-y-1 pl-5 text-sm text-foreground">
        {items.map((f) => (
          <li key={f.id}>{f.title}</li>
        ))}
      </ul>
      <div className="flex flex-wrap gap-2">
        <Button size="sm" asChild>
          <Link to="/home/today">Open Today</Link>
        </Button>
        {startPage === "dashboard" ? (
          <Button size="sm" variant="ghost" onClick={() => setStartPage("today")}>
            Make Today my start page
          </Button>
        ) : (
          <Button size="sm" variant="ghost" onClick={() => setStartPage("dashboard")}>
            Start on Dashboard instead
          </Button>
        )}
      </div>
    </WingzCard>
  );
}
