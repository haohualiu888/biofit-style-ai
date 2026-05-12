import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { StyleRecommendation } from "@/types/assessment";

function Advice({ title, items }: { title: string; items: string[] }) {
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

export function StyleCard({ style }: { style: StyleRecommendation }) {
  return (
    <Card className="bg-white">
      <CardHeader>
        <CardTitle>穿搭推荐</CardTitle>
        <p className="text-sm text-slate-500">体型与穿搭主标签：{style.mainStyleLabel}</p>
      </CardHeader>
      <CardContent className="grid gap-5 md:grid-cols-2">
        <Advice title="上衣建议" items={style.topAdvice} />
        <Advice title="下装建议" items={style.bottomAdvice} />
        <Advice title="外套建议" items={style.outerwearAdvice} />
        <Advice title="鞋履建议" items={style.shoesAdvice} />
        <Advice title="颜色建议" items={style.colorAdvice} />
        <Advice title="面料建议" items={style.fabricAdvice} />
        <Advice title="运动穿搭建议" items={style.sportsOutfitAdvice} />
        <Advice title="日常 / 通勤穿搭建议" items={style.dailyCommuteAdvice} />
        <div className="md:col-span-2">
          <Advice title="需要避免的穿搭错误" items={style.avoidMistakes} />
        </div>
      </CardContent>
    </Card>
  );
}
