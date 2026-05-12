import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { TrainingRecommendation } from "@/types/assessment";

function ListBlock({ title, items }: { title: string; items: string[] }) {
  return (
    <div>
      <p className="text-sm font-semibold text-slate-900">{title}</p>
      <ul className="mt-2 space-y-2 text-sm leading-6 text-slate-600">
        {items.map((item) => (
          <li key={item} className="rounded-md bg-slate-50 px-3 py-2">
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function TrainingCard({ training }: { training: TrainingRecommendation }) {
  return (
    <Card className="bg-white">
      <CardHeader>
        <CardTitle>训练推荐</CardTitle>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-lg border bg-slate-50 p-4">
            <p className="text-sm text-slate-500">每周训练频率</p>
            <p className="mt-2 font-semibold leading-6 text-slate-950">{training.weeklyFrequency}</p>
          </div>
          <div className="rounded-lg border bg-slate-50 p-4">
            <p className="text-sm text-slate-500">单次训练时长</p>
            <p className="mt-2 font-semibold leading-6 text-slate-950">{training.sessionDuration}</p>
          </div>
        </div>
        <ListBlock title="推荐训练方向" items={training.directions} />
        <ListBlock title="推荐训练结构" items={training.structure} />
        <ListBlock title="优先训练部位" items={training.priorityParts} />
        <ListBlock title="推荐动作类型" items={training.recommendedMovements} />
        <ListBlock title="不建议优先做的运动" items={training.notRecommendedFirst} />
        <ListBlock title="风险提示" items={training.riskNotes} />
        <p className="rounded-lg border bg-cyan-50 p-4 text-sm leading-7 text-cyan-950">{training.logicExplanation}</p>
      </CardContent>
    </Card>
  );
}
