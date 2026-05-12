import Link from "next/link";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Hero() {
  return (
    <section className="border-b bg-white">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 md:grid-cols-[1.08fr_0.92fr] md:items-center md:py-20">
        <div>
          <p className="mb-4 inline-flex items-center gap-2 rounded-md border bg-slate-50 px-3 py-1.5 text-sm font-medium text-slate-700">
            <ShieldCheck className="h-4 w-4 text-cyan-700" />
            免费、无登录、浏览器端生成
          </p>
          <h1 className="max-w-3xl text-4xl font-semibold leading-tight text-slate-950 md:text-6xl">
            基于身体数据的私人运动与穿搭方案
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-8 text-slate-600 md:text-lg">
            输入你的身体信息、目标和风险状态，生成专属身体画像、训练建议、体型穿搭建议和 4 周优化报告。
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button asChild size="lg">
              <Link href="/assessment">
                开始生成我的方案
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link href="#values">查看三大能力</Link>
            </Button>
          </div>
        </div>
        <div className="rounded-lg border bg-slate-50 p-5 shadow-soft">
          <div className="rounded-md bg-white p-5">
            <div className="mb-5 flex items-center justify-between gap-4">
              <div>
                <p className="text-sm text-slate-500">BioFit Report Preview</p>
                <p className="mt-1 text-xl font-semibold text-slate-950">久坐腰腹优先改善型</p>
              </div>
              <span className="rounded-md bg-cyan-50 px-3 py-1 text-sm font-medium text-cyan-800">风险：中</span>
            </div>
            <div className="space-y-4">
              {[
                ["身体画像", "久坐、腰腹变化、肩颈紧张和执行门槛共同决定优先级"],
                ["训练策略", "低冲击有氧 + 基础力量 + 核心稳定 + 背臀激活"],
                ["穿搭方向", "高腰线、挺括面料、低对比配色和通勤利落感"]
              ].map(([title, text]) => (
                <div key={title} className="rounded-md border bg-white p-4">
                  <p className="text-sm font-semibold text-slate-950">{title}</p>
                  <p className="mt-2 text-sm leading-6 text-slate-600">{text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
