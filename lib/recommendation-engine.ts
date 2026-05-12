import type {
  ActionChecklist,
  FourWeekPlan,
  Gender,
  NutritionRecoveryAdvice,
  ReportResult,
  RiskLevel,
  RuleTag,
  ScoreProfile,
  StyleRecommendation,
  TrainingRecommendation,
  UserAssessment
} from "@/types/assessment";

export const REPORT_DISCLAIMER =
  "本报告基于用户输入信息和通用运动科学、体型穿搭逻辑生成，仅用于健康生活方式、运动习惯和穿搭参考，不构成医学诊断、治疗建议、康复处方或个体化医疗建议。如存在持续疼痛、心血管疾病、严重肥胖、近期损伤、术后恢复、孕期、产后恢复或其他医学问题，请先咨询医生、物理治疗师或专业医疗人员。";

const RULE_TAGS: RuleTag[] = [
  "fat_loss_priority",
  "abdominal_fat_priority",
  "muscle_gain_priority",
  "posture_priority",
  "pelvic_tilt_priority",
  "cardio_priority",
  "strength_priority",
  "low_impact_required",
  "habit_building_priority",
  "recovery_priority",
  "sedentary_profile",
  "knee_risk",
  "lumbar_risk",
  "shoulder_neck_risk",
  "wrist_risk",
  "ankle_risk",
  "high_medical_caution",
  "style_slimming_priority",
  "style_height_priority",
  "commute_style_priority",
  "social_style_priority",
  "sportswear_priority",
  "upper_body_volume",
  "shoulder_balance",
  "waist_abdomen_visual",
  "hip_thigh_balance",
  "calf_balance",
  "proportion_optimization",
  "premium_minimal_style"
];

type Rule = {
  name: string;
  when: (assessment: UserAssessment, metrics: { bmi: number; whr?: number }) => boolean;
  weights: Partial<Record<RuleTag, number>>;
};

function emptyScores(): Record<RuleTag, number> {
  return RULE_TAGS.reduce((acc, tag) => {
    acc[tag] = 0;
    return acc;
  }, {} as Record<RuleTag, number>);
}

function addScores(scores: Record<RuleTag, number>, weights: Partial<Record<RuleTag, number>>) {
  Object.entries(weights).forEach(([tag, value]) => {
    scores[tag as RuleTag] += value ?? 0;
  });
}

function hasAny<T extends string>(values: T[], targets: T[]) {
  return targets.some((target) => values.includes(target));
}

function unique<T>(items: T[]) {
  return Array.from(new Set(items.filter(Boolean)));
}

function topTags(scores: Record<RuleTag, number>, limit = 7) {
  return Object.entries(scores)
    .filter(([, score]) => score > 0)
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([tag]) => tag as RuleTag);
}

const tagLabels: Record<RuleTag, string> = {
  fat_loss_priority: "体脂管理优先",
  abdominal_fat_priority: "腰腹变化优先",
  muscle_gain_priority: "增肌增重优先",
  posture_priority: "体态改善优先",
  pelvic_tilt_priority: "骨盆与小腹控制优先",
  cardio_priority: "心肺基础提升",
  strength_priority: "力量表现提升",
  low_impact_required: "低冲击训练优先",
  habit_building_priority: "长期习惯建立",
  recovery_priority: "恢复管理优先",
  sedentary_profile: "久坐活动量偏低",
  knee_risk: "膝关节风险关注",
  lumbar_risk: "腰背风险关注",
  shoulder_neck_risk: "肩颈风险关注",
  wrist_risk: "手腕风险关注",
  ankle_risk: "踝关节稳定关注",
  high_medical_caution: "需要更谨慎的运动边界",
  style_slimming_priority: "显瘦穿搭优先",
  style_height_priority: "显高穿搭优先",
  commute_style_priority: "通勤形象优化",
  social_style_priority: "社交形象优化",
  sportswear_priority: "运动穿搭优化",
  upper_body_volume: "上半身量感优化",
  shoulder_balance: "肩部比例优化",
  waist_abdomen_visual: "腰腹视觉优化",
  hip_thigh_balance: "臀胯腿部比例优化",
  calf_balance: "小腿线条优化",
  proportion_optimization: "整体比例优化",
  premium_minimal_style: "高级简洁风格"
};

// These rules are deliberately explicit. Later, a local model or API model can replace
// the scoring layer while keeping the same UserAssessment -> ScoreProfile -> ReportResult contract.
const rules: Rule[] = [
  { name: "BMI >= 24，提高体脂管理优先级", when: (_, m) => m.bmi >= 24, weights: { fat_loss_priority: 2, style_slimming_priority: 1 } },
  { name: "BMI >= 28，提高低冲击和医学谨慎权重", when: (_, m) => m.bmi >= 28, weights: { low_impact_required: 3, high_medical_caution: 1, fat_loss_priority: 2 } },
  { name: "腰臀比偏高时，腰腹与比例优化权重上升", when: (a, m) => Boolean(m.whr && ((a.gender === "男" && m.whr >= 0.9) || (a.gender === "女" && m.whr >= 0.85))), weights: { abdominal_fat_priority: 2, waist_abdomen_visual: 2, proportion_optimization: 1 } },
  { name: "腰腹变小目标，提高腰腹优先级", when: (a) => a.goals.includes("腰腹变小"), weights: { abdominal_fat_priority: 3, fat_loss_priority: 2, waist_abdomen_visual: 2 } },
  { name: "减脂瘦身目标，提高减脂与低冲击组合权重", when: (a) => a.goals.includes("减脂瘦身"), weights: { fat_loss_priority: 3, low_impact_required: 1 } },
  { name: "增肌增重目标，提高抗阻训练、蛋白和恢复权重", when: (a) => a.goals.includes("增肌增重"), weights: { muscle_gain_priority: 4, strength_priority: 2, recovery_priority: 1 } },
  { name: "身材塑形目标，提高力量和比例优化权重", when: (a) => a.goals.includes("身材塑形"), weights: { strength_priority: 2, muscle_gain_priority: 1, proportion_optimization: 1 } },
  { name: "圆肩驼背目标，提高体态、肩颈和背部训练权重", when: (a) => a.goals.includes("改善圆肩驼背"), weights: { posture_priority: 4, shoulder_neck_risk: 1 } },
  { name: "骨盆前倾或小腹突出目标，提高核心稳定与臀部激活权重", when: (a) => a.goals.includes("改善骨盆前倾 / 小腹突出"), weights: { pelvic_tilt_priority: 4, posture_priority: 2, lumbar_risk: 1 } },
  { name: "肩颈紧张目标，提高肩胛控制和胸椎活动权重", when: (a) => a.goals.includes("改善肩颈紧张"), weights: { shoulder_neck_risk: 3, posture_priority: 2 } },
  { name: "腰背不适目标，提高腰椎谨慎和核心稳定权重", when: (a) => a.goals.includes("改善腰背不适"), weights: { lumbar_risk: 3, posture_priority: 2, low_impact_required: 1 } },
  { name: "心肺耐力目标，提高心肺基础重建权重", when: (a) => a.goals.includes("提升心肺耐力"), weights: { cardio_priority: 4 } },
  { name: "力量表现目标，提高力量训练权重", when: (a) => a.goals.includes("提升力量表现"), weights: { strength_priority: 4, muscle_gain_priority: 1 } },
  { name: "长期运动习惯目标，提高习惯建立权重", when: (a) => a.goals.includes("建立长期运动习惯"), weights: { habit_building_priority: 4 } },
  { name: "久坐 6 至 9 小时，提高久坐画像权重", when: (a) => a.sedentaryHours === "6 至 9 小时", weights: { sedentary_profile: 2, posture_priority: 1 } },
  { name: "久坐 9 小时以上，提高久坐和体态优先级", when: (a) => a.sedentaryHours === "9 小时以上", weights: { sedentary_profile: 3, posture_priority: 2, habit_building_priority: 1 } },
  { name: "久坐办公或学生状态，提高久坐与肩颈管理权重", when: (a) => ["长时间坐办公室", "学生久坐"].includes(a.dailyStatus), weights: { sedentary_profile: 2, shoulder_neck_risk: 1, posture_priority: 1 } },
  { name: "几乎不运动或训练中断，提高基础重建权重", when: (a) => ["几乎不运动", "曾经系统训练，现在中断"].includes(a.trainingFoundation), weights: { habit_building_priority: 3, low_impact_required: 1 } },
  { name: "每周 3 次以上训练基础，提高系统训练权重", when: (a) => ["每周 3 至 4 次", "每周 5 次以上"].includes(a.trainingFoundation), weights: { strength_priority: 2, muscle_gain_priority: 1, cardio_priority: 1 } },
  { name: "膝盖不适，提高膝关节风险与低冲击权重", when: (a) => a.risks.includes("膝盖不适"), weights: { knee_risk: 3, low_impact_required: 2 } },
  { name: "体重较大担心跑跳，提高低冲击和膝关节保护权重", when: (a) => a.risks.includes("体重较大，担心跑跳伤膝盖"), weights: { knee_risk: 2, low_impact_required: 3, fat_loss_priority: 1 } },
  { name: "腰椎下背不适，提高腰椎与核心稳定权重", when: (a) => a.risks.includes("腰椎 / 下背不适"), weights: { lumbar_risk: 3, posture_priority: 2, low_impact_required: 1 } },
  { name: "肩颈紧张，提高肩颈风险和体态权重", when: (a) => a.risks.includes("肩颈紧张"), weights: { shoulder_neck_risk: 3, posture_priority: 2 } },
  { name: "手腕不适，提高手腕风险权重", when: (a) => a.risks.includes("手腕不适"), weights: { wrist_risk: 3 } },
  { name: "踝关节不稳，提高踝关节和低冲击权重", when: (a) => a.risks.includes("踝关节不稳"), weights: { ankle_risk: 3, low_impact_required: 1 } },
  { name: "心肺基础较差，提高心肺基础重建但控制强度", when: (a) => a.risks.includes("心肺基础较差"), weights: { cardio_priority: 2, low_impact_required: 2 } },
  { name: "长期久坐活动量低，提高久坐和习惯建立权重", when: (a) => a.risks.includes("长期久坐，活动量很低"), weights: { sedentary_profile: 3, habit_building_priority: 2, posture_priority: 1 } },
  { name: "睡眠不足，提高恢复优先级", when: (a) => a.risks.includes("睡眠不足") || a.sleepStatus === "少于 6 小时", weights: { recovery_priority: 2 } },
  { name: "经常熬夜或作息不规律，提高恢复优先级", when: (a) => a.risks.includes("经常熬夜") || a.sleepStatus === "作息非常不规律", weights: { recovery_priority: 2 } },
  { name: "压力较大，提高恢复管理权重", when: (a) => a.risks.includes("压力较大") || ["较高", "很高，影响睡眠和饮食"].includes(a.stressLevel), weights: { recovery_priority: 2 } },
  { name: "近期受伤，提高医学谨慎和低冲击权重", when: (a) => a.risks.includes("近期受伤"), weights: { high_medical_caution: 2, low_impact_required: 2, recovery_priority: 2 } },
  { name: "产后恢复，提高医学谨慎和恢复权重", when: (a) => a.risks.includes("产后恢复"), weights: { high_medical_caution: 2, recovery_priority: 2, low_impact_required: 2 } },
  { name: "严重不适程度，直接提高医学谨慎权重", when: (a) => a.discomfortLevel === "严重，建议先咨询医生或康复专业人员", weights: { high_medical_caution: 5, low_impact_required: 2 } },
  { name: "特殊医学情况，提高医学谨慎权重", when: (a) => hasAny(a.medicalFlags, ["高血压 / 心血管问题", "严重肥胖", "术后恢复期", "孕期", "医生曾建议限制运动"]), weights: { high_medical_caution: 5, low_impact_required: 2 } },
  { name: "显瘦穿搭目标，提高显瘦穿搭权重", when: (a) => a.goals.includes("显瘦穿搭"), weights: { style_slimming_priority: 3 } },
  { name: "显高穿搭目标，提高显高穿搭权重", when: (a) => a.goals.includes("显高穿搭"), weights: { style_height_priority: 3, proportion_optimization: 2 } },
  { name: "通勤穿搭目标，提高通勤质感权重", when: (a) => a.goals.includes("通勤穿搭更得体") || a.outfitScenes.includes("通勤"), weights: { commute_style_priority: 3, premium_minimal_style: 1 } },
  { name: "运动穿搭目标，提高运动穿搭权重", when: (a) => a.goals.includes("运动穿搭更好看") || a.outfitScenes.includes("健身"), weights: { sportswear_priority: 3 } },
  { name: "社交形象目标，提高社交场景与比例优化权重", when: (a) => a.goals.includes("约会 / 社交形象提升") || hasAny(a.outfitScenes, ["约会", "拍照 / 社交媒体"]), weights: { social_style_priority: 3, proportion_optimization: 1 } },
  { name: "腰腹明显，提高腰腹视觉优化权重", when: (a) => a.bodyConcerns.includes("腰腹明显"), weights: { waist_abdomen_visual: 3, style_slimming_priority: 1 } },
  { name: "上半身厚或上身量感强，提高上半身量感优化权重", when: (a) => hasAny(a.bodyConcerns, ["上半身厚", "胸部明显 / 上身量感强", "脖子短"]), weights: { upper_body_volume: 3, style_slimming_priority: 1 } },
  { name: "肩窄或肩宽，提高肩部比例优化权重", when: (a) => hasAny(a.bodyConcerns, ["肩窄", "肩宽", "头肩比例不协调"]), weights: { shoulder_balance: 3, proportion_optimization: 1 } },
  { name: "腿短，提高比例和显高权重", when: (a) => a.bodyConcerns.includes("腿短"), weights: { proportion_optimization: 3, style_height_priority: 2 } },
  { name: "臀胯宽或大腿粗，提高臀胯腿部比例优化权重", when: (a) => hasAny(a.bodyConcerns, ["臀胯宽", "大腿粗", "腿型不直"]), weights: { hip_thigh_balance: 3 } },
  { name: "小腿粗，提高小腿线条优化权重", when: (a) => a.bodyConcerns.includes("小腿粗"), weights: { calf_balance: 3 } },
  { name: "简约高级低调风格，提高高级极简权重", when: (a) => hasAny(a.stylePreferences, ["简约", "高级感", "低调耐看", "利落通勤"]), weights: { premium_minimal_style: 2 } },
  { name: "显瘦风格偏好，提高显瘦穿搭权重", when: (a) => a.stylePreferences.includes("显瘦") || a.bodyConcerns.includes("显胖"), weights: { style_slimming_priority: 2 } },
  { name: "显高风格偏好，提高显高穿搭权重", when: (a) => a.stylePreferences.includes("显高"), weights: { style_height_priority: 2, proportion_optimization: 1 } },
  { name: "外卖、甜饮、夜宵和饮食不规律，提高减脂与恢复管理权重", when: (a) => hasAny(a.dietStatus ? [a.dietStatus] : [], ["经常外卖", "经常暴饮暴食", "饮食不规律", "奶茶 / 甜饮较多", "夜宵较多"]), weights: { fat_loss_priority: 1, recovery_priority: 1 } },
  { name: "执行难点提示需要降低启动门槛", when: (a) => hasAny(a.executionBarriers, ["没时间", "坚持不下来", "不知道怎么练"]), weights: { habit_building_priority: 2 } }
];

export function calculateBMI(heightCm: number, weightKg: number) {
  const heightM = heightCm / 100;
  return Number((weightKg / (heightM * heightM)).toFixed(1));
}

export function getBMICategory(bmi: number) {
  if (bmi < 18.5) return "偏瘦";
  if (bmi < 24) return "正常范围";
  if (bmi < 28) return "超重范围";
  return "肥胖范围";
}

export function getBMIInterpretation(bmi: number) {
  if (bmi < 18.5) return "BMI 处于偏瘦范围，建议关注肌肉量、力量训练和规律营养摄入。";
  if (bmi < 24) return "BMI 处于正常范围，重点可以根据目标进行塑形、体态或运动表现优化。";
  if (bmi < 28) return "BMI 处于超重范围，建议优先进行体脂管理和低冲击训练。";
  return "BMI 处于肥胖范围，建议优先进行低冲击减脂、饮食结构调整和风险控制。";
}

export function calculateWHR(waistCm?: number, hipCm?: number) {
  if (!waistCm || !hipCm) return undefined;
  return Number((waistCm / hipCm).toFixed(2));
}

export function getWHRInterpretation(whr: number | undefined, gender: Gender) {
  if (!whr) return "未填写完整腰臀数据，暂不进行腰臀比判断。";
  if (gender === "男") {
    return whr >= 0.9 ? "男性腰臀比达到 0.90 及以上，建议关注腰腹脂肪分布和腰线管理。" : "腰臀比暂未达到常用关注阈值，可继续结合目标做体脂、力量或体态优化。";
  }
  if (gender === "女") {
    return whr >= 0.85 ? "女性腰臀比达到 0.85 及以上，建议关注腰腹脂肪分布和穿搭比例。" : "腰臀比暂未达到常用关注阈值，可继续结合目标做塑形和比例优化。";
  }
  return "已计算腰臀比；由于性别选择为其他 / 暂不透露，系统不使用性别阈值，只作为腰腹比例参考。";
}

export function buildScoreProfile(assessment: UserAssessment): ScoreProfile {
  const bmi = calculateBMI(assessment.heightCm, assessment.weightKg);
  const whr = calculateWHR(assessment.waistCm, assessment.hipCm);
  const scores = emptyScores();
  const triggeredRules: string[] = [];

  rules.forEach((rule) => {
    if (rule.when(assessment, { bmi, whr })) {
      addScores(scores, rule.weights);
      triggeredRules.push(rule.name);
    }
  });

  return {
    scores,
    triggeredRules,
    topTags: topTags(scores)
  };
}

export function assessRiskLevel(assessment: UserAssessment, scoreProfile: ScoreProfile): RiskLevel {
  const { scores } = scoreProfile;
  if (scores.high_medical_caution >= 5) return "建议先咨询专业人员";

  const riskCount = assessment.risks.filter((risk) => risk !== "无明显风险").length;
  const riskScore =
    riskCount +
    scores.low_impact_required / 3 +
    scores.recovery_priority / 3 +
    scores.knee_risk / 3 +
    scores.lumbar_risk / 3 +
    scores.shoulder_neck_risk / 4;

  if (riskScore >= 6) return "较高";
  if (riskScore >= 3) return "中";
  return "低";
}

export function classifyBodyProfile(assessment: UserAssessment, scoreProfile: ScoreProfile) {
  const s = scoreProfile.scores;
  const candidates = [
    { label: "恢复优先型", score: s.high_medical_caution * 2 + s.recovery_priority },
    { label: "久坐腰腹优先改善型", score: s.sedentary_profile + s.abdominal_fat_priority + s.fat_loss_priority },
    { label: "低冲击减脂优先型", score: s.low_impact_required + s.fat_loss_priority + s.knee_risk },
    { label: "体态修复优先型", score: s.posture_priority + s.shoulder_neck_risk + s.lumbar_risk + s.pelvic_tilt_priority },
    { label: "增肌塑形优先型", score: s.muscle_gain_priority + s.strength_priority },
    { label: "通勤形象优化型", score: s.commute_style_priority + s.premium_minimal_style },
    { label: "比例穿搭优化型", score: s.proportion_optimization + s.style_height_priority + s.style_slimming_priority },
    { label: "运动基础重建型", score: s.habit_building_priority + s.cardio_priority }
  ];

  return candidates.sort((a, b) => b.score - a.score)[0]?.label ?? "基础习惯优化型";
}

function getPriorityIssues(assessment: UserAssessment, scoreProfile: ScoreProfile) {
  const s = scoreProfile.scores;
  const issues = [
    ...(s.high_medical_caution >= 5 ? ["先确认运动边界与专业安全建议"] : []),
    ...(s.abdominal_fat_priority >= 3 || s.fat_loss_priority >= 4 ? ["腰腹脂肪与体脂管理"] : []),
    ...(s.sedentary_profile >= 3 ? ["久坐导致的核心、臀部和背部激活不足"] : []),
    ...(s.posture_priority >= 4 ? ["圆肩驼背、肩颈或腰背体态问题"] : []),
    ...(s.muscle_gain_priority >= 4 ? ["肌肉量、力量基础和训练恢复"] : []),
    ...(s.recovery_priority >= 3 ? ["睡眠、熬夜和压力恢复管理"] : []),
    ...(s.commute_style_priority >= 3 ? ["通勤穿搭质感与得体度"] : []),
    ...(s.proportion_optimization >= 3 || s.style_height_priority >= 3 ? ["身材比例与显高显瘦穿搭"] : []),
    ...(assessment.executionBarriers.length ? ["降低执行门槛，建立可持续习惯"] : [])
  ];

  return unique(issues).slice(0, 3);
}

export function generateBodyInsight(assessment: UserAssessment, scoreProfile: ScoreProfile) {
  const s = scoreProfile.scores;
  const focus = [
    s.low_impact_required >= 4 ? "低冲击、可持续的训练基础" : "循序渐进的训练节奏",
    s.fat_loss_priority >= 4 ? "体脂管理" : "",
    s.abdominal_fat_priority >= 3 ? "腰腹变化" : "",
    s.posture_priority >= 4 ? "体态改善" : "",
    s.muscle_gain_priority >= 4 ? "增肌塑形" : "",
    s.commute_style_priority >= 3 ? "通勤形象" : "",
    s.proportion_optimization >= 3 ? "穿搭比例优化" : ""
  ].filter(Boolean);

  return `根据你的身高、体重、运动基础、久坐时间、目标和风险输入，你当前更适合先围绕「${focus.slice(0, 4).join("、")}」建立方案。报告会优先避开可能加重不适的训练方式，用更稳的训练结构、恢复建议和可执行的穿搭策略，帮助你在不制造焦虑的前提下逐步改善身体状态和外在呈现。`;
}

function weeklyFrequency(assessment: UserAssessment, riskLevel: RiskLevel) {
  if (riskLevel === "建议先咨询专业人员") return "暂不建议自行安排高强度训练；以轻量活动、散步和专业评估后的训练为主";
  if (assessment.weeklyTrainingDays === "1 至 2 天") return "每周 1 至 2 次正式训练，另外加入 2 次 10 分钟轻量活动";
  if (assessment.weeklyTrainingDays === "3 天") return "每周 3 次训练，建议 2 次力量 + 1 次低冲击有氧或体态训练";
  if (assessment.weeklyTrainingDays === "4 天") return "每周 4 次训练，建议 2 至 3 次力量 + 1 至 2 次有氧 / 体态";
  return "每周 5 天以内即可，至少保留 1 至 2 天恢复，避免连续高强度";
}

function sessionDuration(time: string, riskLevel: RiskLevel) {
  if (riskLevel === "建议先咨询专业人员") return "单次 10 至 20 分钟轻量活动，避免主观强度过高";
  if (time === "15 分钟") return "单次 12 至 18 分钟，优先少动作、高质量、低门槛";
  if (time === "30 分钟") return "单次 25 至 35 分钟";
  if (time === "45 分钟") return "单次 40 至 50 分钟";
  return "单次 50 至 70 分钟，包含热身、主训练和放松";
}

export function generateTrainingRecommendation(assessment: UserAssessment, scoreProfile: ScoreProfile): TrainingRecommendation {
  const s = scoreProfile.scores;
  const riskLevel = assessRiskLevel(assessment, scoreProfile);
  const directions: string[] = [];
  const structure: string[] = [];
  const priorityParts: string[] = [];
  const movements: string[] = [];
  const avoid: string[] = [];
  const riskNotes: string[] = [];

  if (riskLevel === "建议先咨询专业人员") {
    directions.push("低风险生活方式活动", "轻量步行与活动度练习", "专业评估后再进入系统训练");
    structure.push("轻量热身 5 分钟", "舒适强度步行或活动 10 至 15 分钟", "呼吸放松和轻柔拉伸 5 分钟");
    riskNotes.push("你选择了较高谨慎项，报告不生成高强度训练建议。请先咨询医生、物理治疗师或专业人员。");
  } else {
    if (s.fat_loss_priority >= 3) directions.push("低冲击减脂 + 基础力量");
    if (s.posture_priority >= 3) directions.push("体态改善 + 核心稳定");
    if (s.muscle_gain_priority >= 3) directions.push("增肌塑形 + 渐进抗阻");
    if (s.cardio_priority >= 3) directions.push("心肺基础重建");
    if (["家里", "无器械", "只能碎片化训练"].includes(assessment.trainingScene)) directions.push("家庭自重训练");
    if (assessment.trainingScene === "健身房") directions.push("健身房系统训练");

    structure.push("热身 5 至 8 分钟：动态活动肩、髋、踝和胸椎");
    structure.push(s.muscle_gain_priority >= 3 ? "力量训练 25 至 40 分钟：围绕推、拉、蹲、髋铰链渐进增加阻力" : "力量训练 20 至 30 分钟：基础动作优先，动作质量优先于强度");
    structure.push(s.fat_loss_priority >= 3 || s.cardio_priority >= 3 ? "低冲击有氧 10 至 20 分钟：快走、骑行、椭圆机或坡度步行" : "专项辅助 8 至 12 分钟：核心、臀部或肩胛稳定");
    structure.push("拉伸放松 5 分钟：重点放在紧张部位和呼吸恢复");
  }

  if (s.pelvic_tilt_priority >= 3) priorityParts.push("核心", "臀部", "髋关节");
  if (s.posture_priority >= 3 || s.shoulder_neck_risk >= 3) priorityParts.push("背部", "肩胛稳定", "胸椎");
  if (s.fat_loss_priority >= 3) priorityParts.push("腿部", "心肺耐力");
  if (s.muscle_gain_priority >= 3 || s.strength_priority >= 3) priorityParts.push("胸肩", "背部", "腿部");
  if (!priorityParts.length) priorityParts.push("核心", "臀部", "背部");

  movements.push("臀桥", "死虫", "鸟狗", "平板支撑变式");
  if (s.posture_priority >= 3 || s.shoulder_neck_risk >= 3) movements.push("坐姿划船 / 弹力带划船", "胸椎旋转", "墙天使或肩胛控制练习", "胸小肌放松");
  if (s.pelvic_tilt_priority >= 3 || s.lumbar_risk >= 3) movements.push("髋屈肌拉伸", "侧桥变式", "髋铰链练习");
  if (s.fat_loss_priority >= 3 || s.cardio_priority >= 3) movements.push("椭圆机 / 快走 / 骑行", "箱式深蹲");
  if (s.muscle_gain_priority >= 3) movements.push("上斜俯卧撑", "器械推拉训练", "罗马尼亚硬拉的轻量学习版");

  if (s.knee_risk >= 2 || s.low_impact_required >= 3) avoid.push("跑步", "跳绳", "高冲击 HIIT", "深蹲跳");
  if (s.lumbar_risk >= 3) avoid.push("高重量硬拉", "高强度卷腹", "过度前屈类动作");
  if (s.shoulder_neck_risk >= 3) avoid.push("一开始大量推举", "耸肩代偿明显的肩部训练");
  if (s.recovery_priority >= 2) avoid.push("长时间空腹高强度训练", "睡眠不足时力竭训练");
  if (s.wrist_risk >= 3) avoid.push("长时间手腕撑地动作");
  if (s.ankle_risk >= 3) avoid.push("快速变向跑跳");
  if (!avoid.length) avoid.push("没有热身的高强度训练", "连续多天力竭训练");

  if (s.knee_risk >= 3) riskNotes.push("膝盖不适或体重较大时，不建议把跑步、跳绳作为第一阶段减脂主力。");
  if (s.lumbar_risk >= 3) riskNotes.push("腰背不适时，先练核心稳定和髋部发力，不急于做高重量硬拉或大量卷腹。");
  if (s.shoulder_neck_risk >= 3) riskNotes.push("肩颈紧张时，优先肩胛控制、背部激活和胸椎活动，推举类动作后置。");
  if (s.recovery_priority >= 2) riskNotes.push("睡眠不足、熬夜或压力较大时，训练强度建议降低，先保证恢复。");
  if (assessment.injuryNote) riskNotes.push(`近期受伤备注：${assessment.injuryNote}`);

  return {
    directions: unique(directions.length ? directions : ["基础力量 + 低中强度有氧", "长期习惯建立"]),
    weeklyFrequency: weeklyFrequency(assessment, riskLevel),
    sessionDuration: sessionDuration(assessment.dailyTrainingTime, riskLevel),
    structure: unique(structure),
    priorityParts: unique(priorityParts).slice(0, 7),
    recommendedMovements: unique(movements).slice(0, 12),
    notRecommendedFirst: unique(avoid),
    logicExplanation: `训练建议来自规则权重最高的标签：${scoreProfile.topTags.slice(0, 5).map((tag) => tagLabels[tag]).join("、")}。系统会优先满足你的主要目标，同时避开膝、腰、肩颈、恢复等风险项。`,
    riskNotes: unique(riskNotes.length ? riskNotes : ["当前未发现明显高风险输入，但仍建议从热身、动作质量和恢复开始管理。"])
  };
}

export function generateNutritionRecoveryAdvice(assessment: UserAssessment, scoreProfile: ScoreProfile): NutritionRecoveryAdvice {
  const s = scoreProfile.scores;
  const dietPriorities: string[] = [];

  if (s.fat_loss_priority >= 3 || s.abdominal_fat_priority >= 3) {
    dietPriorities.push("先控制总热量，减少甜饮、夜宵和油炸频率，不建议极端节食。");
    dietPriorities.push("每餐尽量有蛋白质、蔬菜和主食，避免只靠少吃硬扛。");
  }
  if (s.muscle_gain_priority >= 3) {
    dietPriorities.push("规律三餐，训练日保证优质蛋白和足够主食，帮助训练恢复。");
  }
  if (!dietPriorities.length) dietPriorities.push("保持规律三餐，优先减少最明显的不稳定饮食习惯。");

  return {
    dietPriorities: unique(dietPriorities),
    proteinAdvice: s.muscle_gain_priority >= 3 ? "增肌增重阶段建议每餐安排鸡蛋、鱼虾、瘦肉、豆制品或奶制品等优质蛋白。" : "减脂或塑形阶段也需要蛋白质，建议每餐保留一掌心左右的优质蛋白来源。",
    takeawayAdvice: assessment.dietStatus === "经常外卖" ? "外卖优先选高蛋白、少油炸、少勾芡、可加蔬菜的组合，例如轻食饭、盖浇饭少酱、粉面加蛋加肉少汤油。" : undefined,
    sweetDrinkLateSnackAdvice: hasAny([assessment.dietStatus], ["奶茶 / 甜饮较多", "夜宵较多"])
      ? "奶茶、甜饮或夜宵可以先从频率下手，比如从每天改为每周 2 至 3 次，再逐步替换为无糖茶、气泡水或高蛋白加餐。"
      : undefined,
    sleepAdvice: s.recovery_priority >= 2 ? "睡眠少于 6 小时、经常熬夜或作息不规律时，不建议频繁高强度训练。优先把训练做短、做稳，并尽量固定睡前 30 分钟放松流程。" : undefined,
    stressAdvice: ["较高", "很高，影响睡眠和饮食"].includes(assessment.stressLevel) ? "压力较高时，把训练视为恢复工具而不是额外任务。选择可完成的小训练，更容易长期坚持。" : undefined
  };
}

export function generateStyleRecommendation(assessment: UserAssessment, scoreProfile: ScoreProfile): StyleRecommendation {
  const s = scoreProfile.scores;
  const c = assessment.bodyConcerns;
  const top: string[] = [];
  const bottom: string[] = [];
  const outerwear: string[] = [];
  const shoes: string[] = [];
  const colors: string[] = [];
  const fabrics: string[] = [];
  const sports: string[] = [];
  const daily: string[] = [];
  const avoid: string[] = [];

  if (s.waist_abdomen_visual >= 3) {
    top.push("优先选择有一定挺括度的短款或正常衣长上衣，避免下摆堆在腰腹位置。");
    bottom.push("下装建议中高腰直筒裤、烟管裤或垂顺长裤，通过腰线和裤型拉长比例。");
    fabrics.push("选择挺括、垂顺、不过度贴身的面料，减少腰腹轮廓暴露。");
    avoid.push("避免软塌贴身上衣、低腰裤和腰腹处强反光面料。");
  }
  if (s.upper_body_volume >= 3) {
    top.push("上半身量感明显时，优先 V 领、纵向门襟、简洁领口和合身不紧身版型。");
    avoid.push("避免高领厚重叠穿、胸前大面积复杂图案和过紧针织。");
  }
  if (c.includes("肩窄")) {
    top.push("肩窄适合肩线清晰的衬衫、夹克或西装，微落肩可以，但不要过度塌肩。");
    outerwear.push("外套可选短夹克、轻结构西装或有肩部轮廓的针织开衫。");
  }
  if (c.includes("肩宽")) {
    top.push("肩宽建议弱化横向扩张，用 V 领、开襟、竖向线条和低饱和颜色拉长上身。");
    avoid.push("避免夸张垫肩、肩部横条纹和过硬的廓形上衣。");
  }
  if (s.hip_thigh_balance >= 3) {
    bottom.push("臀胯宽或大腿粗时，优先直筒裤、A 字裙、深色下装，把视觉重点转移到上半身。");
    avoid.push("避免胯部亮色紧身裤、横向口袋和过多装饰。");
  }
  if (s.style_height_priority >= 3 || c.includes("腿短")) {
    bottom.push("显高优先高腰裤、短上长下、鞋裤同色，减少上下装强烈截断。");
    shoes.push("鞋履建议低帮、利落、鞋面不笨重；通勤可选尖圆头乐福鞋、浅口鞋或简洁运动鞋。");
    avoid.push("避免低腰裤、裤脚堆积和鞋裤颜色反差过强。");
  }
  if (s.calf_balance >= 3) {
    bottom.push("小腿粗时，裤长或靴筒不要刚好卡在小腿最粗处，九分直筒或全长裤更稳。");
    avoid.push("避免中筒靴、七分裤刚好停在小腿最宽位置。");
  }
  if (s.commute_style_priority >= 3) {
    colors.push("通勤建议低饱和颜色：黑、深蓝、灰、白、米白、低饱和蓝绿，整体更专业耐看。");
    fabrics.push("通勤面料优先挺括棉、垂顺西装料、精纺羊毛混纺、细密针织。");
    daily.push("通勤公式：挺括外套 + 简洁内搭 + 中高腰直筒下装 + 干净鞋履。");
  }
  if (s.social_style_priority >= 3) {
    daily.push("约会 / 社交场景重点是干净感和比例，不需要过度复杂；可加入一处适度露肤或柔和材质。");
  }
  if (s.sportswear_priority >= 3 || assessment.outfitScenes.includes("健身")) {
    sports.push("运动穿搭优先功能性、支撑性、吸湿排汗和稳定鞋履，不必过度紧身。");
    sports.push("如果担心暴露焦虑，可用稍宽松速干上衣 + 高腰支撑下装，保持活动舒适。");
  }
  if (s.premium_minimal_style >= 2) {
    colors.push("高级感来自少色、低对比和好版型，不必依赖大 logo 或复杂设计。");
    outerwear.push("外套优先线条干净的西装、风衣、短夹克或挺括衬衫外套。");
  }

  const mainStyleLabel =
    s.waist_abdomen_visual >= 3
      ? "腰腹视觉优化型"
      : s.upper_body_volume >= 3
        ? "上半身量感优化型"
        : s.shoulder_balance >= 3
          ? "肩部比例优化型"
          : s.hip_thigh_balance >= 3
            ? "臀胯比例优化型"
            : s.style_height_priority >= 3
              ? "显高比例优化型"
              : s.commute_style_priority >= 3
                ? "通勤质感提升型"
                : s.sportswear_priority >= 3
                  ? "运动休闲优化型"
                  : "基础轮廓优化型";

  return {
    mainStyleLabel,
    topAdvice: unique(top.length ? top : ["上衣优先合身不贴身、肩线清楚、领口简洁的基础款，先建立干净轮廓。"]),
    bottomAdvice: unique(bottom.length ? bottom : ["下装优先直筒、微锥或垂顺版型，减少褶皱和横向堆积。"]),
    outerwearAdvice: unique(outerwear.length ? outerwear : ["外套选择线条清楚、长度不过度压身高的款式，优先正常肩线或轻结构版型。"]),
    shoesAdvice: unique(shoes.length ? shoes : ["鞋履保持干净、轻量、和下装颜色衔接，能明显提升整体利落感。"]),
    colorAdvice: unique(colors.length ? colors : ["用黑、深蓝、灰白作为基础色，少量加入低饱和蓝绿提升清爽健康感。"]),
    fabricAdvice: unique(fabrics.length ? fabrics : ["面料选择挺括、垂顺、不过度贴身的材质，更容易显得专业和利落。"]),
    sportsOutfitAdvice: unique(sports.length ? sports : ["运动穿搭建议选择支撑稳定的运动鞋、舒适速干面料和不过度紧绷的版型。"]),
    dailyCommuteAdvice: unique(daily.length ? daily : ["日常先固定 2 至 3 套高腰线、低对比、线条清楚的搭配模板。"]),
    avoidMistakes: unique(avoid.length ? avoid : ["避免同时出现过宽、过长、过软塌三种元素。"])
  };
}

export function generateFourWeekPlan(assessment: UserAssessment, scoreProfile: ScoreProfile): FourWeekPlan {
  const s = scoreProfile.scores;
  return [
    {
      week: "Week 1",
      goal: "建立安全基础和身体感知",
      trainingFocus: ["低强度训练", "动作学习", s.posture_priority >= 3 ? "体态激活和胸椎活动" : "基础力量和轻量有氧"],
      styleFocus: ["确定基础版型", "建立显瘦显高公式", s.waist_abdomen_visual >= 3 ? "先解决腰腹下摆和腰线问题" : "先排除不合身单品"],
      actions: ["完成 2 次低门槛训练", "记录训练后的关节感受", "拍照比较 2 套基础搭配"]
    },
    {
      week: "Week 2",
      goal: "提高训练稳定性",
      trainingFocus: ["增加力量训练", "核心稳定", s.pelvic_tilt_priority >= 3 ? "臀部激活和髋屈肌放松" : "背部、臀部和腿部基础训练"],
      styleFocus: ["优化上衣、下装、鞋履比例", s.style_height_priority >= 3 ? "强化短上长下和鞋裤同色" : "固定通勤或日常模板"],
      actions: ["训练完成率达到 80%", "准备一套固定运动穿搭", "减少一个最影响体感的饮食习惯"]
    },
    {
      week: "Week 3",
      goal: "强化目标部位",
      trainingFocus: [s.fat_loss_priority >= 3 ? "加入低冲击有氧" : "增加重点动作组数", s.muscle_gain_priority >= 3 ? "渐进抗阻训练" : "核心、背部或心肺专项", "保持 1 天恢复"],
      styleFocus: ["针对腰腹、肩部、臀胯或腿部短板专项调整", s.commute_style_priority >= 3 ? "提升通勤面料和配色质感" : "优化社交或休闲场景搭配"],
      actions: ["保留有效动作", "删除引发不适的动作", "整理 3 个适合自己的版型关键词"]
    },
    {
      week: "Week 4",
      goal: "形成可持续模板",
      trainingFocus: ["形成下一阶段训练框架", "确定每周训练频率", "用围度、精神状态和完成率评估进步"],
      styleFocus: ["形成 2 至 3 套可复用穿搭模板", "明确基础色、核心版型和避免清单"],
      actions: ["写下未来 4 周训练安排", "保留最显精神的 2 套搭配", "设置一个可持续的生活方式调整目标"]
    }
  ];
}

export function generateActionChecklist(assessment: UserAssessment, scoreProfile: ScoreProfile): ActionChecklist {
  const s = scoreProfile.scores;
  const training = s.high_medical_caution >= 5
    ? "低风险生活方式活动，先咨询专业人员确认运动边界"
    : s.low_impact_required >= 4
      ? "低冲击有氧 + 基础力量 + 核心稳定"
      : s.muscle_gain_priority >= 4
        ? "渐进抗阻训练 + 蛋白和恢复管理"
        : s.posture_priority >= 4
          ? "体态改善 + 背部、臀部和核心训练"
          : "基础力量结合低中强度有氧";

  const style = s.style_height_priority >= 3
    ? "高腰线、短上长下、鞋裤同色的比例优化"
    : s.waist_abdomen_visual >= 3
      ? "挺括面料、清晰腰线、合身不紧身的腰腹视觉优化"
      : s.commute_style_priority >= 3
        ? "低饱和配色、挺括面料、简洁版型的通勤质感"
        : "干净轮廓、低对比配色和场景化搭配";

  const lifestyle = s.recovery_priority >= 3
    ? "优先调整睡眠、熬夜和压力恢复"
    : hasAny([assessment.dietStatus], ["奶茶 / 甜饮较多", "夜宵较多"])
      ? "先减少甜饮或夜宵频率"
      : assessment.dietStatus === "经常外卖"
        ? "优化外卖选择，减少油炸和甜饮"
        : assessment.sedentaryHours === "9 小时以上"
          ? "每 60 至 90 分钟起身活动 3 分钟"
          : "固定每周训练时间，先提高完成率";

  return {
    today: [
      "完成 10 至 15 分钟低门槛活动：快走、拉伸或基础核心。",
      "从衣柜里找出一套腰线清楚、颜色低对比、鞋裤衔接干净的搭配。",
      "记录今天的睡眠、久坐时间和饮食中最容易调整的一项。"
    ],
    avoidThisWeek: unique([
      s.knee_risk >= 2 || s.low_impact_required >= 3 ? "避免一上来跑步、跳绳或高冲击 HIIT。" : "避免没有热身就做高强度训练。",
      s.recovery_priority >= 2 ? "避免睡眠不足时强行加练或追求力竭。" : "避免连续多天训练到力竭。",
      "避免买只解决情绪、不解决版型和比例的单品。"
    ]),
    bestTrainingDirection: training,
    bestStyleDirection: style,
    topLifestyleAdjustment: lifestyle
  };
}

function normalizeAssessment(assessment: UserAssessment): UserAssessment {
  return {
    ...assessment,
    risks: assessment.risks.length ? assessment.risks : ["无明显风险"],
    medicalFlags: assessment.medicalFlags.length ? assessment.medicalFlags : ["无以上情况"],
    bodyConcerns: assessment.bodyConcerns ?? [],
    outfitScenes: assessment.outfitScenes ?? [],
    stylePreferences: assessment.stylePreferences ?? [],
    executionBarriers: assessment.executionBarriers ?? []
  };
}

export function generateReport(assessment: UserAssessment): ReportResult {
  const normalized = normalizeAssessment(assessment);
  const bmi = calculateBMI(normalized.heightCm, normalized.weightKg);
  const whr = calculateWHR(normalized.waistCm, normalized.hipCm);
  const scoreProfile = buildScoreProfile(normalized);
  const riskLevel = assessRiskLevel(normalized, scoreProfile);

  return {
    generatedAt: new Date().toISOString(),
    assessment: normalized,
    bmi,
    bmiCategory: getBMICategory(bmi),
    bmiInterpretation: getBMIInterpretation(bmi),
    whr,
    whrInterpretation: getWHRInterpretation(whr, normalized.gender),
    riskLevel,
    mainProfileLabel: classifyBodyProfile(normalized, scoreProfile),
    priorityIssues: getPriorityIssues(normalized, scoreProfile),
    bodyStatusTags: scoreProfile.topTags.slice(0, 8).map((tag) => tagLabels[tag]),
    bodyInsight: generateBodyInsight(normalized, scoreProfile),
    scoreProfile,
    trainingRecommendation: generateTrainingRecommendation(normalized, scoreProfile),
    nutritionRecoveryAdvice: generateNutritionRecoveryAdvice(normalized, scoreProfile),
    styleRecommendation: generateStyleRecommendation(normalized, scoreProfile),
    fourWeekPlan: generateFourWeekPlan(normalized, scoreProfile),
    actionChecklist: generateActionChecklist(normalized, scoreProfile),
    disclaimer: REPORT_DISCLAIMER
  };
}
