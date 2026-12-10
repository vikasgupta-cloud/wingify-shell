// @summary Home › Cases — one case per problem or opportunity, with owner, status and impact.

import { Link } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { CASES } from "@/data/aiFirst";
import { useAiFirstStore } from "@/store/aiFirst";
import { caseStatus } from "@/components/ai-first/caseState";
import { AiPage, CaseStatusBadge, PersonChip } from "@/components/ai-first/parts";

export default function CasesPage() {
  const fixStage = useAiFirstStore((s) => s.fixStage);
  const testStage = useAiFirstStore((s) => s.testStage);
  return (
    <AiPage title="Cases" subtitle="Each case collects the signals, decision, test and result for one problem or opportunity.">
      <Card className="overflow-hidden shadow-none">
        <table className="w-full text-sm">
          <thead className="text-left text-xs text-muted-foreground">
            <tr className="border-b border-border">
              <th className="px-5 py-3 font-medium">Case</th>
              <th className="px-5 py-3 font-medium">Area</th>
              <th className="px-5 py-3 font-medium">Status</th>
              <th className="px-5 py-3 font-medium">Owner</th>
              <th className="px-5 py-3 font-medium">Impact</th>
              <th className="px-5 py-3 font-medium">Opened</th>
            </tr>
          </thead>
          <tbody>
            {CASES.map((c) => (
              <tr key={c.id} className="border-b border-border last:border-0 hover:bg-muted/50">
                <td className="px-5 py-4">
                  <Link to={`/home/cases/${c.id}`} className="font-medium text-foreground hover:underline">
                    #{c.number} · {c.title}
                  </Link>
                </td>
                <td className="px-5 py-4 text-muted-foreground">{c.area}</td>
                <td className="px-5 py-4">
                  <CaseStatusBadge status={caseStatus(c, fixStage[c.id], testStage[c.id])} />
                </td>
                <td className="px-5 py-4">
                  <PersonChip id={c.owner} />
                </td>
                <td className="px-5 py-4 text-foreground">{c.impact}</td>
                <td className="px-5 py-4 text-muted-foreground">{c.opened}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </AiPage>
  );
}
