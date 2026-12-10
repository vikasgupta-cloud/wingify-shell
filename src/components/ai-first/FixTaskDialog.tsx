// @summary Create a fix task: Wingify sends it to the owner in Slack and email; it can be copied into any tracker.

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { personName, PEOPLE, type Case } from "@/data/aiFirst";

export default function FixTaskDialog({ c, open, onOpenChange, onSend }: { c: Case; open: boolean; onOpenChange: (o: boolean) => void; onSend: (text: string) => void }) {
  const [text, setText] = useState(c.fix?.task ?? "");
  const [slack, setSlack] = useState(true);
  const [email, setEmail] = useState(true);
  const [copied, setCopied] = useState(false);
  const to = c.fix?.to ?? c.owner;
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Create a fix task</DialogTitle>
          <DialogDescription>
            Sent to {personName(to)} ({PEOPLE[to]?.role}). Wingz attached the error, affected browsers and 3 example recordings.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-1">
            <Label>Task</Label>
            <Textarea rows={5} value={text} onChange={(e) => setText(e.target.value)} />
          </div>
          <div className="flex flex-wrap gap-6">
            <label className="flex items-center gap-2 text-sm">
              <Checkbox checked={slack} onCheckedChange={(v) => setSlack(v === true)} /> Slack (#checkout-squad)
            </label>
            <label className="flex items-center gap-2 text-sm">
              <Checkbox checked={email} onCheckedChange={(v) => setEmail(v === true)} /> Email
            </label>
          </div>
          <p className="text-xs text-muted-foreground">{c.fix?.verify}</p>
        </div>
        <DialogFooter className="gap-2 sm:justify-between">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              void navigator.clipboard?.writeText(text);
              setCopied(true);
            }}
          >
            {copied ? "Copied" : "Copy for your tracker"}
          </Button>
          <Button size="sm" disabled={!text.trim() || (!slack && !email)} onClick={() => onSend(text)}>
            Send fix task
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
