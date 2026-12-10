// @summary Ask Wingz about one case, in a side panel, without leaving the case.

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import type { Case } from "@/data/aiFirst";
import { EvidenceFooter, WingzBadge } from "./parts";

export default function CaseAskPanel({ c, open, onOpenChange }: { c: Case; open: boolean; onOpenChange: (o: boolean) => void }) {
  const [thread, setThread] = useState<{ q: string; a: string }[]>([]);
  const [text, setText] = useState("");
  const asked = new Set(thread.map((t) => t.q));
  const ask = (q: string) => {
    const hit = c.ask?.find((x) => x.q === q);
    setThread((t) => [...t, { q, a: hit?.a ?? "In this prototype Wingz answers the suggested questions. In the product, this answer uses the case's evidence, your goal and the business profile." }]);
    setText("");
  };
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full space-y-4 overflow-y-auto sm:max-w-md">
        <SheetHeader>
          <SheetTitle>Ask about Case #{c.number}</SheetTitle>
          <SheetDescription>Wingz answers from this case's evidence, your goal and the business profile.</SheetDescription>
        </SheetHeader>
        {thread.map((t) => (
          <div key={t.q} className="space-y-2">
            <p className="ml-auto w-fit max-w-[85%] rounded-md bg-muted px-3 py-2 text-sm text-foreground">{t.q}</p>
            <div className="space-y-2 rounded-md bg-highlight-bg p-3">
              <WingzBadge />
              <p className="text-sm text-foreground">{t.a}</p>
              <EvidenceFooter evidence={c.evidenceFooter} />
            </div>
          </div>
        ))}
        <div className="space-y-2">
          <p className="text-xs text-muted-foreground">{thread.length ? "Ask a follow-up" : "Suggested"}</p>
          <div className="flex flex-col items-start gap-2">
            {(c.ask ?? []).filter((x) => !asked.has(x.q)).map((x) => (
              <Button key={x.q} size="sm" variant="outline" onClick={() => ask(x.q)}>
                {x.q}
              </Button>
            ))}
          </div>
        </div>
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (text.trim()) ask(text.trim());
          }}
        >
          <Input value={text} onChange={(e) => setText(e.target.value)} placeholder="Ask about this case…" />
          <Button type="submit" size="sm" disabled={!text.trim()}>
            Ask
          </Button>
        </form>
      </SheetContent>
    </Sheet>
  );
}
