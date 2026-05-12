import { SiteHeader } from "@/components/SiteHeader";
import { AssessmentForm } from "@/components/assessment/AssessmentForm";

export default function AssessmentPage() {
  return (
    <>
      <SiteHeader />
      <main className="bg-slate-50">
        <div className="mx-auto max-w-5xl px-4 py-8 md:py-12">
          <div className="mb-7">
            <p className="text-sm font-semibold text-cyan-800">BioFit Assessment</p>
            <h1 className="mt-2 text-3xl font-semibold text-slate-950 md:text-4xl">生成你的个性化方案</h1>
            <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600">
              请尽量按真实状态填写。系统会基于规则权重生成身体画像、训练建议、体型穿搭建议和 4 周优化报告。
            </p>
          </div>
          <AssessmentForm />
        </div>
      </main>
    </>
  );
}
