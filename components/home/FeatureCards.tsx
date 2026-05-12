import { Brain, Dumbbell, Shirt } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const features = [
  {
    icon: Brain,
    title: "身体画像识别",
    description: "识别你的身体状态、训练优先级和风险因素。"
  },
  {
    icon: Dumbbell,
    title: "个性化训练推荐",
    description: "根据目标、运动基础、疼痛风险和时间条件，推荐更适合你的训练方向。"
  },
  {
    icon: Shirt,
    title: "体型穿搭建议",
    description: "基于身材困扰、场景和风格偏好，给出显瘦、显高、通勤和运动穿搭建议。"
  }
];

export function FeatureCards() {
  return (
    <section id="values" className="bg-slate-50">
      <div className="mx-auto max-w-6xl px-4 py-14">
        <div className="mb-8">
          <p className="text-sm font-semibold text-cyan-800">三大能力</p>
          <h2 className="mt-2 text-2xl font-semibold text-slate-950 md:text-3xl">先判断身体状态，再匹配训练和穿搭策略</h2>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {features.map((feature) => (
            <Card key={feature.title} className="bg-white">
              <CardHeader>
                <span className="flex h-10 w-10 items-center justify-center rounded-md bg-slate-950 text-white">
                  <feature.icon className="h-5 w-5" />
                </span>
                <CardTitle>{feature.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm leading-7 text-slate-600">{feature.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
