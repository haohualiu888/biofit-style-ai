"use client";

import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { AlertTriangle, ArrowRight, Check, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select } from "@/components/ui/select";
import { FormSection } from "@/components/assessment/FormSection";
import { ProgressBar } from "@/components/assessment/ProgressBar";
import { generateReport } from "@/lib/recommendation-engine";
import type { UserAssessment } from "@/types/assessment";

const genderOptions = ["男", "女", "其他 / 暂不透露"] as const;
const trainingFoundationOptions = ["几乎不运动", "每周 1 至 2 次", "每周 3 至 4 次", "每周 5 次以上", "曾经系统训练，现在中断"] as const;
const trainingSceneOptions = ["家里", "健身房", "户外", "公司 / 学校附近", "无器械", "只能碎片化训练"] as const;
const dailyStatusOptions = ["长时间坐办公室", "学生久坐", "经常站立工作", "经常出差", "体力劳动较多", "时间不规律"] as const;
const sedentaryHourOptions = ["少于 4 小时", "4 至 6 小时", "6 至 9 小时", "9 小时以上"] as const;
const goalOptions = ["减脂瘦身", "腰腹变小", "增肌增重", "身材塑形", "改善圆肩驼背", "改善骨盆前倾 / 小腹突出", "改善肩颈紧张", "改善腰背不适", "提升心肺耐力", "提升力量表现", "显瘦穿搭", "显高穿搭", "通勤穿搭更得体", "运动穿搭更好看", "约会 / 社交形象提升", "建立长期运动习惯"] as const;
const riskOptions = ["膝盖不适", "腰椎 / 下背不适", "肩颈紧张", "手腕不适", "踝关节不稳", "心肺基础较差", "体重较大，担心跑跳伤膝盖", "长期久坐，活动量很低", "睡眠不足", "经常熬夜", "压力较大", "近期受伤", "产后恢复", "无明显风险"] as const;
const discomfortOptions = ["轻微，不影响日常生活", "中等，会影响部分动作", "明显，运动时容易加重", "严重，建议先咨询医生或康复专业人员"] as const;
const medicalFlagOptions = ["高血压 / 心血管问题", "糖代谢异常 / 血糖问题", "严重肥胖", "术后恢复期", "孕期", "医生曾建议限制运动", "无以上情况"] as const;
const bodyConcernOptions = ["显胖", "腰腹明显", "上半身厚", "肩窄", "肩宽", "胸部明显 / 上身量感强", "臀胯宽", "腿短", "大腿粗", "小腿粗", "腿型不直", "脖子短", "头肩比例不协调", "不知道适合什么风格"] as const;
const outfitSceneOptions = ["通勤", "约会", "健身", "休闲", "商务", "校园", "旅行", "拍照 / 社交媒体"] as const;
const stylePreferenceOptions = ["简约", "高级感", "显瘦", "显高", "运动休闲", "商务休闲", "温柔干净", "利落通勤", "低调耐看", "有设计感"] as const;
const budgetOptions = ["尽量低预算", "中等预算，重视性价比", "可以为质感和版型付费", "先不考虑预算，只要适合"] as const;
const trainingTimeOptions = ["15 分钟", "30 分钟", "45 分钟", "60 分钟以上"] as const;
const weeklyDaysOptions = ["1 至 2 天", "3 天", "4 天", "5 天以上"] as const;
const dietOptions = ["经常外卖", "正常三餐", "高蛋白饮食", "经常暴饮暴食", "饮食不规律", "奶茶 / 甜饮较多", "夜宵较多", "正在控制饮食"] as const;
const sleepOptions = ["少于 6 小时", "6 至 7 小时", "7 至 8 小时", "8 小时以上", "作息非常不规律"] as const;
const stressOptions = ["较低", "中等", "较高", "很高，影响睡眠和饮食"] as const;
const barrierOptions = ["没时间", "不知道怎么练", "坚持不下来", "怕受伤", "饮食控制难", "没有健身房条件", "不知道怎么穿", "预算有限", "社交应酬多"] as const;

const optionalNumber = (min: number, max: number, message: string) =>
  z.preprocess(
    (value) => (value === "" || value === undefined || value === null ? undefined : Number(value)),
    z.number().min(min, message).max(max, message).optional()
  );

const assessmentSchema = z.object({
  gender: z.enum(genderOptions),
  age: z.coerce.number().min(12, "年龄需在 12 至 80 岁之间").max(80, "年龄需在 12 至 80 岁之间"),
  heightCm: z.coerce.number().min(120, "身高需在 120 至 220 cm 之间").max(220, "身高需在 120 至 220 cm 之间"),
  weightKg: z.coerce.number().min(30, "体重需在 30 至 200 kg 之间").max(200, "体重需在 30 至 200 kg 之间"),
  waistCm: optionalNumber(40, 160, "腰围需在 40 至 160 cm 之间"),
  hipCm: optionalNumber(50, 180, "臀围需在 50 至 180 cm 之间"),
  shoulderWidthCm: optionalNumber(25, 70, "肩宽需在 25 至 70 cm 之间"),
  trainingFoundation: z.enum(trainingFoundationOptions),
  trainingScene: z.enum(trainingSceneOptions),
  dailyStatus: z.enum(dailyStatusOptions),
  sedentaryHours: z.enum(sedentaryHourOptions),
  goals: z.array(z.enum(goalOptions)).min(1, "至少选择一个目标"),
  risks: z.array(z.enum(riskOptions)).default([]),
  discomfortLevel: z.enum(discomfortOptions).optional(),
  injuryNote: z.string().max(160, "备注请控制在 160 字以内").optional(),
  medicalFlags: z.array(z.enum(medicalFlagOptions)).default([]),
  bodyConcerns: z.array(z.enum(bodyConcernOptions)).default([]),
  outfitScenes: z.array(z.enum(outfitSceneOptions)).default([]),
  stylePreferences: z.array(z.enum(stylePreferenceOptions)).default([]),
  budgetPreference: z.enum(budgetOptions),
  dailyTrainingTime: z.enum(trainingTimeOptions),
  weeklyTrainingDays: z.enum(weeklyDaysOptions),
  dietStatus: z.enum(dietOptions),
  sleepStatus: z.enum(sleepOptions),
  stressLevel: z.enum(stressOptions),
  executionBarriers: z.array(z.enum(barrierOptions)).default([])
});

type AssessmentFormValues = z.infer<typeof assessmentSchema>;

const defaultValues: AssessmentFormValues = {
  gender: "女",
  age: 28,
  heightCm: 165,
  weightKg: 60,
  waistCm: undefined,
  hipCm: undefined,
  shoulderWidthCm: undefined,
  trainingFoundation: "每周 1 至 2 次",
  trainingScene: "家里",
  dailyStatus: "长时间坐办公室",
  sedentaryHours: "6 至 9 小时",
  goals: ["减脂瘦身", "腰腹变小"],
  risks: [],
  discomfortLevel: undefined,
  injuryNote: "",
  medicalFlags: [],
  bodyConcerns: ["腰腹明显"],
  outfitScenes: ["通勤", "休闲"],
  stylePreferences: ["简约", "高级感"],
  budgetPreference: "中等预算，重视性价比",
  dailyTrainingTime: "30 分钟",
  weeklyTrainingDays: "3 天",
  dietStatus: "正常三餐",
  sleepStatus: "6 至 7 小时",
  stressLevel: "中等",
  executionBarriers: ["不知道怎么练"]
};

function ErrorText({ message }: { message?: string }) {
  return message ? <p className="mt-2 text-sm text-red-600">{message}</p> : null;
}

function RequiredMark({ optional = false }: { optional?: boolean }) {
  return (
    <span className={optional ? "text-xs font-medium text-slate-400" : "text-xs font-medium text-cyan-700"}>
      {optional ? "可选" : "必填"}
    </span>
  );
}

function Field({
  label,
  children,
  error,
  hint,
  optional = false
}: {
  label: string;
  children: React.ReactNode;
  error?: string;
  hint?: string;
  optional?: boolean;
}) {
  return (
    <div>
      <div className="flex items-center gap-2">
        <Label>{label}</Label>
        <RequiredMark optional={optional} />
      </div>
      {hint ? <p className="mt-1 text-xs leading-5 text-slate-500">{hint}</p> : null}
      <div className="mt-2">{children}</div>
      <ErrorText message={error} />
    </div>
  );
}

function ChipGroup<T extends string>({
  options,
  value,
  onChange
}: {
  options: readonly T[];
  value: T[];
  onChange: (next: T[]) => void;
}) {
  return (
    <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
      {options.map((option) => {
        const checked = value.includes(option);
        return (
          <button
            type="button"
            key={option}
            onClick={() => onChange(checked ? value.filter((item) => item !== option) : [...value, option])}
            className={`flex min-h-11 items-center gap-3 rounded-md border px-3 py-2 text-left text-sm transition ${
              checked ? "border-cyan-700 bg-cyan-50 text-cyan-950 shadow-sm" : "bg-white text-slate-700 hover:bg-slate-50"
            }`}
          >
            <span
              aria-hidden="true"
              className={`flex h-5 w-5 shrink-0 items-center justify-center rounded border ${
                checked ? "border-cyan-700 bg-cyan-700 text-white" : "border-slate-300 bg-white"
              }`}
            >
              {checked ? <Check className="h-3.5 w-3.5" /> : null}
            </span>
            <span>{option}</span>
          </button>
        );
      })}
    </div>
  );
}

function RadioCards<T extends string>({
  value,
  onChange,
  options
}: {
  value: T;
  onChange: (value: T) => void;
  options: readonly T[];
}) {
  return (
    <RadioGroup value={value} onValueChange={(next) => onChange(next as T)} className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
      {options.map((option) => (
        <label
          key={option}
          className={`flex min-h-11 cursor-pointer items-center gap-3 rounded-md border px-3 py-2 text-sm transition ${
            value === option ? "border-cyan-700 bg-cyan-50 text-cyan-950" : "bg-white text-slate-700 hover:bg-slate-50"
          }`}
        >
          <RadioGroupItem value={option} />
          <span>{option}</span>
        </label>
      ))}
    </RadioGroup>
  );
}

const riskNeedsDiscomfort = ["膝盖不适", "腰椎 / 下背不适", "肩颈紧张", "手腕不适", "踝关节不稳", "近期受伤", "产后恢复"];

export function AssessmentForm() {
  const router = useRouter();
  const {
    control,
    register,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm<AssessmentFormValues>({
    resolver: zodResolver(assessmentSchema),
    defaultValues
  });

  const watched = useWatch({ control });
  const selectedRisks = watched.risks ?? [];
  const showDiscomfort = selectedRisks.some((risk) => riskNeedsDiscomfort.includes(risk));
  const showInjuryNote = selectedRisks.includes("近期受伤");
  const checks = [
    watched.gender,
    watched.age,
    watched.heightCm,
    watched.weightKg,
    watched.trainingFoundation,
    watched.trainingScene,
    watched.dailyStatus,
    watched.sedentaryHours,
    watched.goals?.length,
    watched.dailyTrainingTime,
    watched.weeklyTrainingDays,
    watched.dietStatus,
    watched.sleepStatus,
    watched.stressLevel
  ];
  const progress = Math.min(100, Math.round((checks.filter(Boolean).length / checks.length) * 100));

  const onSubmit = (values: AssessmentFormValues) => {
    const normalized: UserAssessment = {
      ...values,
      risks: values.risks.length ? values.risks : ["无明显风险"],
      medicalFlags: values.medicalFlags.length ? values.medicalFlags : ["无以上情况"],
      injuryNote: values.injuryNote?.trim() || undefined
    };
    const report = generateReport(normalized);
    localStorage.setItem("biofit-assessment", JSON.stringify(normalized));
    localStorage.setItem("biofit-report", JSON.stringify(report));
    router.push("/report");
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5 pb-24 md:pb-5">
      <ProgressBar value={progress} />

      <FormSection index={1} title="基础身体信息" description="只需填写你确定的信息；腰围、臀围、肩宽不知道可以跳过，不影响生成报告。">
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="性别">
            <Controller control={control} name="gender" render={({ field }) => <RadioCards options={genderOptions} value={field.value} onChange={field.onChange} />} />
          </Field>
          <Field label="年龄" error={errors.age?.message}>
            <Input type="number" inputMode="numeric" {...register("age")} />
          </Field>
          <Field label="身高 cm" error={errors.heightCm?.message}>
            <Input type="number" inputMode="decimal" {...register("heightCm")} />
          </Field>
          <Field label="体重 kg" error={errors.weightKg?.message}>
            <Input type="number" inputMode="decimal" {...register("weightKg")} />
          </Field>
          <Field label="腰围 cm" optional error={errors.waistCm?.message} hint="如果你不清楚可以不填；填写后系统会用于判断腰腹脂肪分布和穿搭比例。">
            <Input type="number" inputMode="decimal" placeholder="可不填" {...register("waistCm")} />
          </Field>
          <Field label="臀围 cm" optional error={errors.hipCm?.message} hint="如果你不清楚可以不填；填写后系统会用于计算腰臀比。">
            <Input type="number" inputMode="decimal" placeholder="可不填" {...register("hipCm")} />
          </Field>
          <Field label="肩宽 cm" optional error={errors.shoulderWidthCm?.message} hint="用于辅助判断肩部比例和上衣版型建议，不清楚可以不填。">
            <Input type="number" inputMode="decimal" placeholder="可不填" {...register("shoulderWidthCm")} />
          </Field>
          <Field label="当前运动基础">
            <Select {...register("trainingFoundation")}>{trainingFoundationOptions.map((option) => <option key={option}>{option}</option>)}</Select>
          </Field>
          <Field label="主要训练场景">
            <Select {...register("trainingScene")}>{trainingSceneOptions.map((option) => <option key={option}>{option}</option>)}</Select>
          </Field>
          <Field label="职业 / 日常状态">
            <Select {...register("dailyStatus")}>{dailyStatusOptions.map((option) => <option key={option}>{option}</option>)}</Select>
          </Field>
          <Field label="每日久坐时间">
            <Select {...register("sedentaryHours")}>{sedentaryHourOptions.map((option) => <option key={option}>{option}</option>)}</Select>
          </Field>
        </div>
      </FormSection>

      <FormSection index={2} title="目标识别" description="可以多选。系统会根据目标权重决定训练、饮食恢复和穿搭模块的重点。">
        <Controller control={control} name="goals" render={({ field }) => <ChipGroup options={goalOptions} value={field.value} onChange={field.onChange} />} />
        <ErrorText message={errors.goals?.message} />
      </FormSection>

      <FormSection index={3} title="风险识别" description="这部分会影响训练强度和动作边界。选择得越真实，建议越稳。">
        <div className="mb-5 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm leading-7 text-amber-900">
          <div className="flex gap-2">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <p>如存在持续疼痛、慢性疾病、术后恢复、严重肥胖、心血管疾病或近期损伤，请先咨询医生、物理治疗师或专业人员。</p>
          </div>
        </div>
        <div className="space-y-5">
          <Field label="当前身体风险" optional>
            <Controller control={control} name="risks" render={({ field }) => <ChipGroup options={riskOptions} value={field.value} onChange={field.onChange} />} />
          </Field>
          {showDiscomfort ? (
            <Field label="疼痛或不适程度" optional>
              <Controller control={control} name="discomfortLevel" render={({ field }) => <RadioCards options={discomfortOptions} value={field.value ?? "轻微，不影响日常生活"} onChange={field.onChange} />} />
            </Field>
          ) : null}
          {showInjuryNote ? (
            <Field label="近期受伤备注" optional error={errors.injuryNote?.message} hint="请简单描述受伤部位、发生时间、是否已经就医。例如：两周前跑步后膝盖疼，未就医。">
              <textarea
                className="min-h-24 w-full rounded-md border border-input bg-white px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                {...register("injuryNote")}
              />
            </Field>
          ) : null}
          <Field label="疾病或特殊情况提示" optional>
            <Controller control={control} name="medicalFlags" render={({ field }) => <ChipGroup options={medicalFlagOptions} value={field.value} onChange={field.onChange} />} />
          </Field>
        </div>
      </FormSection>

      <FormSection index={4} title="体型与穿搭偏好" description="这不是评价身材，而是帮助系统判断版型、比例和场景需求。">
        <div className="space-y-5">
          <Field label="常见身材困扰" optional>
            <Controller control={control} name="bodyConcerns" render={({ field }) => <ChipGroup options={bodyConcernOptions} value={field.value} onChange={field.onChange} />} />
          </Field>
          <Field label="主要穿搭场景" optional>
            <Controller control={control} name="outfitScenes" render={({ field }) => <ChipGroup options={outfitSceneOptions} value={field.value} onChange={field.onChange} />} />
          </Field>
          <Field label="风格偏好" optional>
            <Controller control={control} name="stylePreferences" render={({ field }) => <ChipGroup options={stylePreferenceOptions} value={field.value} onChange={field.onChange} />} />
          </Field>
          <Field label="穿搭预算倾向">
            <Controller control={control} name="budgetPreference" render={({ field }) => <RadioCards options={budgetOptions} value={field.value} onChange={field.onChange} />} />
          </Field>
        </div>
      </FormSection>

      <FormSection index={5} title="生活方式" description="不用追求完美，系统会根据你的现实约束降低启动门槛。">
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="每天可训练时间">
            <Select {...register("dailyTrainingTime")}>{trainingTimeOptions.map((option) => <option key={option}>{option}</option>)}</Select>
          </Field>
          <Field label="每周可训练天数">
            <Select {...register("weeklyTrainingDays")}>{weeklyDaysOptions.map((option) => <option key={option}>{option}</option>)}</Select>
          </Field>
          <Field label="饮食状态">
            <Select {...register("dietStatus")}>{dietOptions.map((option) => <option key={option}>{option}</option>)}</Select>
          </Field>
          <Field label="睡眠状态">
            <Select {...register("sleepStatus")}>{sleepOptions.map((option) => <option key={option}>{option}</option>)}</Select>
          </Field>
          <Field label="当前压力状态">
            <Select {...register("stressLevel")}>{stressOptions.map((option) => <option key={option}>{option}</option>)}</Select>
          </Field>
          <Field label="执行难点" optional>
            <Controller control={control} name="executionBarriers" render={({ field }) => <ChipGroup options={barrierOptions} value={field.value} onChange={field.onChange} />} />
          </Field>
        </div>
      </FormSection>

      <FormSection index={6} title="生成报告" description="报告会在浏览器端生成并保存到本机 localStorage，不上传服务器。">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <p className="flex gap-2 text-sm leading-7 text-slate-600">
            <Info className="mt-1 h-4 w-4 shrink-0 text-cyan-700" />
            未填写腰围、臀围、肩宽不会阻止提交；报告中会自动说明未纳入对应判断。
          </p>
          <Button type="submit" size="lg" disabled={isSubmitting} className="hidden w-full md:inline-flex md:w-auto">
            生成我的个性化身体与穿搭方案
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </FormSection>

      <div className="fixed inset-x-0 bottom-0 z-20 border-t bg-white/95 p-3 backdrop-blur md:hidden">
        <Button type="submit" size="lg" disabled={isSubmitting} className="w-full">
          生成我的个性化身体与穿搭方案
          <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
    </form>
  );
}
