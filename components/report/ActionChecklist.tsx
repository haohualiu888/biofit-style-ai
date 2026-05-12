import { CheckCircle2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { ActionChecklist as ActionChecklistType } from "@/types/assessment";

function Checklist({ title, items }: { title: string; items: string[] }) {
  return (
    <div>
      <p className="text-sm font-semibold text-slate-900">{title}</p>
      <ul className="mt-2 space-y-2 text-sm leading-6 text-slate-600">
        {items.map((item) => (
          <li key={item} className="flex gap-2 rounded-md bg-slate-50 px-3 py-2">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-cyan-700" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function ActionChecklist({ checklist }: { checklist: ActionChecklistType }) {
  return (
    <Card className="bg-white">
      <CardHeader>
        <CardTitle>今日行动清单</CardTitle>
      </CardHeader>
      <CardContent className="grid gap-5 md:grid-cols-2">
        <Checklist title="今天就可以做的 3 件事" items={checklist.today} />
        <Checklist title="本周必须避免的 3 件事" items={checklist.avoidThisWeek} />
        <div className="rounded-lg border bg-cyan-50 p-4">
          <p className="text-sm text-cyan-800">最推荐的训练方向</p>
          <p className="mt-2 font-semibold leading-6 text-cyan-950">{checklist.bestTrainingDirection}</p>
        </div>
        <div className="rounded-lg border bg-slate-50 p-4">
          <p className="text-sm text-slate-500">最推荐的穿搭方向</p>
          <p className="mt-2 font-semibold leading-6 text-slate-950">{checklist.bestStyleDirection}</p>
        </div>
        <div className="rounded-lg border bg-white p-4 md:col-span-2">
          <p className="text-sm text-slate-500">最应该优先调整的生活习惯</p>
          <p className="mt-2 font-semibold leading-6 text-slate-950">{checklist.topLifestyleAdjustment}</p>
        </div>
      </CardContent>
    </Card>
  );
}
