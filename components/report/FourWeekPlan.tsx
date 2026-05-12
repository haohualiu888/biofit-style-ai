import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { FourWeekPlan as FourWeekPlanType } from "@/types/assessment";

export function FourWeekPlan({ plan }: { plan: FourWeekPlanType }) {
  return (
    <Card className="bg-white">
      <CardHeader>
        <CardTitle>4 周训练与穿搭优化计划</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="relative space-y-5 before:absolute before:bottom-2 before:left-4 before:top-2 before:w-px before:bg-slate-200">
          {plan.map((item, index) => (
            <div key={item.week} className="relative pl-10">
              <span className="absolute left-0 top-1 flex h-8 w-8 items-center justify-center rounded-full bg-slate-950 text-xs font-semibold text-white">
                {index + 1}
              </span>
              <div className="rounded-lg border bg-slate-50 p-4">
                <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-sm font-semibold text-cyan-800">{item.week}</p>
                  <p className="text-sm font-semibold text-slate-950">本周目标：{item.goal}</p>
                </div>
                <div className="mt-4 grid gap-4 md:grid-cols-3">
                  <Block title="训练重点" items={item.trainingFocus} />
                  <Block title="穿搭重点" items={item.styleFocus} />
                  <Block title="行动建议" items={item.actions} />
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

function Block({ title, items }: { title: string; items: string[] }) {
  return (
    <div>
      <p className="text-sm font-semibold text-slate-900">{title}</p>
      <ul className="mt-2 space-y-2 text-sm leading-6 text-slate-600">
        {items.map((text) => (
          <li key={text}>{text}</li>
        ))}
      </ul>
    </div>
  );
}
