export type Gender = "男" | "女" | "其他 / 暂不透露";

export type TrainingFoundation =
  | "几乎不运动"
  | "每周 1 至 2 次"
  | "每周 3 至 4 次"
  | "每周 5 次以上"
  | "曾经系统训练，现在中断";

export type TrainingScene =
  | "家里"
  | "健身房"
  | "户外"
  | "公司 / 学校附近"
  | "无器械"
  | "只能碎片化训练";

export type DailyStatus =
  | "长时间坐办公室"
  | "学生久坐"
  | "经常站立工作"
  | "经常出差"
  | "体力劳动较多"
  | "时间不规律";

export type SedentaryHours = "少于 4 小时" | "4 至 6 小时" | "6 至 9 小时" | "9 小时以上";

export type Goal =
  | "减脂瘦身"
  | "腰腹变小"
  | "增肌增重"
  | "身材塑形"
  | "改善圆肩驼背"
  | "改善骨盆前倾 / 小腹突出"
  | "改善肩颈紧张"
  | "改善腰背不适"
  | "提升心肺耐力"
  | "提升力量表现"
  | "显瘦穿搭"
  | "显高穿搭"
  | "通勤穿搭更得体"
  | "运动穿搭更好看"
  | "约会 / 社交形象提升"
  | "建立长期运动习惯";

export type Risk =
  | "膝盖不适"
  | "腰椎 / 下背不适"
  | "肩颈紧张"
  | "手腕不适"
  | "踝关节不稳"
  | "心肺基础较差"
  | "体重较大，担心跑跳伤膝盖"
  | "长期久坐，活动量很低"
  | "睡眠不足"
  | "经常熬夜"
  | "压力较大"
  | "近期受伤"
  | "产后恢复"
  | "无明显风险";

export type DiscomfortLevel =
  | "轻微，不影响日常生活"
  | "中等，会影响部分动作"
  | "明显，运动时容易加重"
  | "严重，建议先咨询医生或康复专业人员";

export type MedicalFlag =
  | "高血压 / 心血管问题"
  | "糖代谢异常 / 血糖问题"
  | "严重肥胖"
  | "术后恢复期"
  | "孕期"
  | "医生曾建议限制运动"
  | "无以上情况";

export type BodyConcern =
  | "显胖"
  | "腰腹明显"
  | "上半身厚"
  | "肩窄"
  | "肩宽"
  | "胸部明显 / 上身量感强"
  | "臀胯宽"
  | "腿短"
  | "大腿粗"
  | "小腿粗"
  | "腿型不直"
  | "脖子短"
  | "头肩比例不协调"
  | "不知道适合什么风格";

export type OutfitScene = "通勤" | "约会" | "健身" | "休闲" | "商务" | "校园" | "旅行" | "拍照 / 社交媒体";

export type StylePreference =
  | "简约"
  | "高级感"
  | "显瘦"
  | "显高"
  | "运动休闲"
  | "商务休闲"
  | "温柔干净"
  | "利落通勤"
  | "低调耐看"
  | "有设计感";

export type BudgetPreference =
  | "尽量低预算"
  | "中等预算，重视性价比"
  | "可以为质感和版型付费"
  | "先不考虑预算，只要适合";

export type TrainingTime = "15 分钟" | "30 分钟" | "45 分钟" | "60 分钟以上";
export type WeeklyTrainingDays = "1 至 2 天" | "3 天" | "4 天" | "5 天以上";

export type DietStatus =
  | "经常外卖"
  | "正常三餐"
  | "高蛋白饮食"
  | "经常暴饮暴食"
  | "饮食不规律"
  | "奶茶 / 甜饮较多"
  | "夜宵较多"
  | "正在控制饮食";

export type SleepStatus = "少于 6 小时" | "6 至 7 小时" | "7 至 8 小时" | "8 小时以上" | "作息非常不规律";

export type StressLevel = "较低" | "中等" | "较高" | "很高，影响睡眠和饮食";

export type ExecutionBarrier =
  | "没时间"
  | "不知道怎么练"
  | "坚持不下来"
  | "怕受伤"
  | "饮食控制难"
  | "没有健身房条件"
  | "不知道怎么穿"
  | "预算有限"
  | "社交应酬多";

export type RuleTag =
  | "fat_loss_priority"
  | "abdominal_fat_priority"
  | "muscle_gain_priority"
  | "posture_priority"
  | "pelvic_tilt_priority"
  | "cardio_priority"
  | "strength_priority"
  | "low_impact_required"
  | "habit_building_priority"
  | "recovery_priority"
  | "sedentary_profile"
  | "knee_risk"
  | "lumbar_risk"
  | "shoulder_neck_risk"
  | "wrist_risk"
  | "ankle_risk"
  | "high_medical_caution"
  | "style_slimming_priority"
  | "style_height_priority"
  | "commute_style_priority"
  | "social_style_priority"
  | "sportswear_priority"
  | "upper_body_volume"
  | "shoulder_balance"
  | "waist_abdomen_visual"
  | "hip_thigh_balance"
  | "calf_balance"
  | "proportion_optimization"
  | "premium_minimal_style";

export interface UserAssessment {
  gender: Gender;
  age: number;
  heightCm: number;
  weightKg: number;
  waistCm?: number;
  hipCm?: number;
  shoulderWidthCm?: number;
  trainingFoundation: TrainingFoundation;
  trainingScene: TrainingScene;
  dailyStatus: DailyStatus;
  sedentaryHours: SedentaryHours;
  goals: Goal[];
  risks: Risk[];
  discomfortLevel?: DiscomfortLevel;
  injuryNote?: string;
  medicalFlags: MedicalFlag[];
  bodyConcerns: BodyConcern[];
  outfitScenes: OutfitScene[];
  stylePreferences: StylePreference[];
  budgetPreference: BudgetPreference;
  dailyTrainingTime: TrainingTime;
  weeklyTrainingDays: WeeklyTrainingDays;
  dietStatus: DietStatus;
  sleepStatus: SleepStatus;
  stressLevel: StressLevel;
  executionBarriers: ExecutionBarrier[];
}

export interface ScoreProfile {
  scores: Record<RuleTag, number>;
  triggeredRules: string[];
  topTags: RuleTag[];
}

export type RiskLevel = "低" | "中" | "较高" | "建议先咨询专业人员";

export interface TrainingRecommendation {
  directions: string[];
  weeklyFrequency: string;
  sessionDuration: string;
  structure: string[];
  priorityParts: string[];
  recommendedMovements: string[];
  notRecommendedFirst: string[];
  logicExplanation: string;
  riskNotes: string[];
}

export interface NutritionRecoveryAdvice {
  dietPriorities: string[];
  proteinAdvice: string;
  takeawayAdvice?: string;
  sweetDrinkLateSnackAdvice?: string;
  sleepAdvice?: string;
  stressAdvice?: string;
}

export interface StyleRecommendation {
  mainStyleLabel: string;
  topAdvice: string[];
  bottomAdvice: string[];
  outerwearAdvice: string[];
  shoesAdvice: string[];
  colorAdvice: string[];
  fabricAdvice: string[];
  sportsOutfitAdvice: string[];
  dailyCommuteAdvice: string[];
  avoidMistakes: string[];
}

export interface FourWeekItem {
  week: string;
  goal: string;
  trainingFocus: string[];
  styleFocus: string[];
  actions: string[];
}

export type FourWeekPlan = FourWeekItem[];

export interface ActionChecklist {
  today: string[];
  avoidThisWeek: string[];
  bestTrainingDirection: string;
  bestStyleDirection: string;
  topLifestyleAdjustment: string;
}

export interface ReportResult {
  generatedAt: string;
  assessment: UserAssessment;
  bmi: number;
  bmiCategory: string;
  bmiInterpretation: string;
  whr?: number;
  whrInterpretation?: string;
  riskLevel: RiskLevel;
  mainProfileLabel: string;
  priorityIssues: string[];
  bodyStatusTags: string[];
  bodyInsight: string;
  scoreProfile: ScoreProfile;
  trainingRecommendation: TrainingRecommendation;
  nutritionRecoveryAdvice: NutritionRecoveryAdvice;
  styleRecommendation: StyleRecommendation;
  fourWeekPlan: FourWeekPlan;
  actionChecklist: ActionChecklist;
  disclaimer: string;
}
