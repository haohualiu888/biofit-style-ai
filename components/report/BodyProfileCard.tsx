import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { ReportResult } from "@/types/assessment";

const riskClass: Record<ReportResult["riskLevel"], string> = {
  低: "border-emerald-200 bg-emerald-50 text-emerald-800",
  中: "border-cyan-200 bg-cyan-50 text-cyan-800",
  较高: "border-amber-200 bg-amber-50 text-amber-800",
  建议先咨询专业人员: "border-red-200 bg-red-50 text-red-800"
};

export function BodyProfileCard({ report }: { report: ReportResult }) {
  return (
    <Card className="bg-white">
      <CardHeader>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-cyan-800">你的身体画像</p>
            <CardTitle className="mt-2 text-2xl">{report.mainProfileLabel}</CardTitle>
          </div>
          <Badge className={riskClass[report.riskLevel]}>基础风险等级：{report.riskLevel}</Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-lg border bg-slate-50 p-4">
            <p className="text-sm text-slate-500">BMI</p>
            <p className="mt-1 text-3xl font-semibold text-slate-950">{report.bmi}</p>
            <p className="mt-2 text-sm font-medium text-slate-800">{report.bmiCategory}</p>
            <p className="mt-2 text-sm leading-6 text-slate-600">{report.bmiInterpretation}</p>
          </div>
          <div className="rounded-lg border bg-slate-50 p-4">
            <p className="text-sm text-slate-500">腰臀比 WHR</p>
            <p className="mt-1 text-3xl font-semibold text-slate-950">{report.whr ?? "未填写"}</p>
            <p className="mt-2 text-sm leading-6 text-slate-600">{report.whrInterpretation}</p>
          </div>
        </div>

        <div>
          <p className="text-sm font-semibold text-slate-900">当前最优先解决的 3 件事</p>
          <div className="mt-3 grid gap-2 md:grid-cols-3">
            {report.priorityIssues.map((issue) => (
              <div key={issue} className="rounded-md bg-cyan-50 px-3 py-3 text-sm font-medium leading-6 text-cyan-950">
                {issue}
              </div>
            ))}
          </div>
        </div>

        <div>
          <p className="text-sm font-semibold text-slate-900">身体状态标签</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {report.bodyStatusTags.map((tag) => (
              <Badge key={tag} className="bg-white">
                {tag}
              </Badge>
            ))}
          </div>
        </div>

        <div className="rounded-lg border bg-slate-50 p-4">
          <p className="text-sm font-semibold text-slate-900">身体画像解释</p>
          <p className="mt-2 text-sm leading-7 text-slate-600">{report.bodyInsight}</p>
        </div>
      </CardContent>
    </Card>
  );
}
