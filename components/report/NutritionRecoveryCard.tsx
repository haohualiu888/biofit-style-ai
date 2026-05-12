import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { NutritionRecoveryAdvice } from "@/types/assessment";

export function NutritionRecoveryCard({ advice }: { advice: NutritionRecoveryAdvice }) {
  const extra = [advice.takeawayAdvice, advice.sweetDrinkLateSnackAdvice, advice.sleepAdvice, advice.stressAdvice].filter(Boolean) as string[];

  return (
    <Card className="bg-white">
      <CardHeader>
        <CardTitle>饮食与恢复建议</CardTitle>
      </CardHeader>
      <CardContent className="space-y-5">
        <div>
          <p className="text-sm font-semibold text-slate-900">饮食优先级</p>
          <ul className="mt-2 space-y-2 text-sm leading-6 text-slate-600">
            {advice.dietPriorities.map((item) => (
              <li key={item} className="rounded-md bg-slate-50 px-3 py-2">
                {item}
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-lg border bg-cyan-50 p-4">
          <p className="text-sm font-semibold text-cyan-950">蛋白质建议</p>
          <p className="mt-2 text-sm leading-7 text-cyan-950">{advice.proteinAdvice}</p>
        </div>
        {extra.length ? (
          <div>
            <p className="text-sm font-semibold text-slate-900">针对你的生活方式</p>
            <ul className="mt-2 space-y-2 text-sm leading-6 text-slate-600">
              {extra.map((item) => (
                <li key={item} className="rounded-md bg-slate-50 px-3 py-2">
                  {item}
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}
