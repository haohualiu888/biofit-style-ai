"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Clipboard, RotateCcw } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ActionChecklist } from "@/components/report/ActionChecklist";
import { BodyProfileCard } from "@/components/report/BodyProfileCard";
import { FourWeekPlan } from "@/components/report/FourWeekPlan";
import { NutritionRecoveryCard } from "@/components/report/NutritionRecoveryCard";
import { StyleCard } from "@/components/report/StyleCard";
import { TrainingCard } from "@/components/report/TrainingCard";
import type { ReportResult } from "@/types/assessment";

function line(title: string, items: string[]) {
  return `${title}：${items.join("；")}`;
}

function reportToText(report: ReportResult) {
  return [
    "基于身体数据的私人运动与穿搭方案",
    "",
    `身体画像主标签：${report.mainProfileLabel}`,
    `基础风险等级：${report.riskLevel}`,
    line("当前最优先解决的 3 件事", report.priorityIssues),
    "",
    "身体数据分析",
    `BMI：${report.bmi}（${report.bmiCategory}）`,
    report.bmiInterpretation,
    report.whr ? `腰臀比 WHR：${report.whr}` : "腰臀比 WHR：未填写完整腰臀数据，暂不进行腰臀比判断",
    report.whrInterpretation ?? "",
    line("身体状态标签", report.bodyStatusTags),
    "",
    "身体画像解释",
    report.bodyInsight,
    "",
    "训练推荐",
    line("推荐训练方向", report.trainingRecommendation.directions),
    `每周训练频率：${report.trainingRecommendation.weeklyFrequency}`,
    `单次训练时长：${report.trainingRecommendation.sessionDuration}`,
    line("推荐训练结构", report.trainingRecommendation.structure),
    line("优先训练部位", report.trainingRecommendation.priorityParts),
    line("推荐动作类型", report.trainingRecommendation.recommendedMovements),
    line("不建议优先做", report.trainingRecommendation.notRecommendedFirst),
    report.trainingRecommendation.logicExplanation,
    line("风险提示", report.trainingRecommendation.riskNotes),
    "",
    "饮食与恢复建议",
    line("饮食优先级", report.nutritionRecoveryAdvice.dietPriorities),
    `蛋白质建议：${report.nutritionRecoveryAdvice.proteinAdvice}`,
    report.nutritionRecoveryAdvice.takeawayAdvice ?? "",
    report.nutritionRecoveryAdvice.sweetDrinkLateSnackAdvice ?? "",
    report.nutritionRecoveryAdvice.sleepAdvice ?? "",
    report.nutritionRecoveryAdvice.stressAdvice ?? "",
    "",
    "穿搭推荐",
    `体型与穿搭主标签：${report.styleRecommendation.mainStyleLabel}`,
    line("上衣建议", report.styleRecommendation.topAdvice),
    line("下装建议", report.styleRecommendation.bottomAdvice),
    line("外套建议", report.styleRecommendation.outerwearAdvice),
    line("鞋履建议", report.styleRecommendation.shoesAdvice),
    line("颜色建议", report.styleRecommendation.colorAdvice),
    line("面料建议", report.styleRecommendation.fabricAdvice),
    line("运动穿搭建议", report.styleRecommendation.sportsOutfitAdvice),
    line("日常 / 通勤穿搭建议", report.styleRecommendation.dailyCommuteAdvice),
    line("需要避免的穿搭错误", report.styleRecommendation.avoidMistakes),
    "",
    "4 周计划",
    ...report.fourWeekPlan.map((week) => `${week.week}：${week.goal}。训练：${week.trainingFocus.join("；")}。穿搭：${week.styleFocus.join("；")}。行动：${week.actions.join("；")}`),
    "",
    "今日行动清单",
    line("今天就可以做的 3 件事", report.actionChecklist.today),
    line("本周必须避免的 3 件事", report.actionChecklist.avoidThisWeek),
    `最推荐的训练方向：${report.actionChecklist.bestTrainingDirection}`,
    `最推荐的穿搭方向：${report.actionChecklist.bestStyleDirection}`,
    `最应该优先调整的生活习惯：${report.actionChecklist.topLifestyleAdjustment}`,
    "",
    report.disclaimer
  ]
    .filter(Boolean)
    .join("\n");
}

const riskClass: Record<ReportResult["riskLevel"], string> = {
  低: "border-emerald-200 bg-emerald-50 text-emerald-800",
  中: "border-cyan-200 bg-cyan-50 text-cyan-800",
  较高: "border-amber-200 bg-amber-50 text-amber-800",
  建议先咨询专业人员: "border-red-200 bg-red-50 text-red-800"
};

export function ReportView() {
  const [report, setReport] = useState<ReportResult | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const raw = localStorage.getItem("biofit-report");
      if (raw) {
        try {
          setReport(JSON.parse(raw) as ReportResult);
        } catch {
          setReport(null);
        }
      }
      setLoaded(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const text = useMemo(() => (report ? reportToText(report) : ""), [report]);

  if (!loaded) {
    return <div className="rounded-lg border bg-white p-8 text-center text-sm text-slate-500">正在读取本地报告...</div>;
  }

  if (!report) {
    return (
      <Card className="bg-white">
        <CardContent className="p-8 text-center">
          <h1 className="text-2xl font-semibold text-slate-950">暂无报告，请先完成测评</h1>
          <p className="mt-3 text-sm leading-7 text-slate-600">报告只保存在你的浏览器本地。如果更换浏览器或清理缓存，需要重新生成。</p>
          <Button asChild className="mt-6">
            <Link href="/assessment">返回测评页</Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-5">
      <section className="rounded-lg border bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div>
            <p className="text-sm font-semibold text-cyan-800">BioFit Style AI Report</p>
            <h1 className="mt-2 text-3xl font-semibold leading-tight text-slate-950 md:text-4xl">你的身体画像</h1>
            <p className="mt-3 text-2xl font-semibold text-slate-950">{report.mainProfileLabel}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Badge className={riskClass[report.riskLevel]}>基础风险等级：{report.riskLevel}</Badge>
              {report.priorityIssues.map((issue) => (
                <Badge key={issue} className="bg-white">
                  {issue}
                </Badge>
              ))}
            </div>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <Button
              type="button"
              variant="outline"
              onClick={async () => {
                await navigator.clipboard.writeText(text);
                setCopied(true);
                window.setTimeout(() => setCopied(false), 1800);
              }}
            >
              <Clipboard className="h-4 w-4" />
              {copied ? "已复制" : "复制报告文本"}
            </Button>
            <Button asChild>
              <Link href="/assessment">
                <RotateCcw className="h-4 w-4" />
                重新测评
              </Link>
            </Button>
          </div>
        </div>
      </section>

      <BodyProfileCard report={report} />
      <TrainingCard training={report.trainingRecommendation} />
      <NutritionRecoveryCard advice={report.nutritionRecoveryAdvice} />
      <StyleCard style={report.styleRecommendation} />
      <FourWeekPlan plan={report.fourWeekPlan} />
      <ActionChecklist checklist={report.actionChecklist} />
      <Card className="border-slate-200 bg-slate-100">
        <CardContent className="p-5">
          <p className="text-sm font-semibold text-slate-950">免责声明</p>
          <p className="mt-2 text-sm leading-7 text-slate-600">{report.disclaimer}</p>
        </CardContent>
      </Card>
    </div>
  );
}
