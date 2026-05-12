import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";

const users = [
  "想减脂瘦身但不知道怎么开始",
  "久坐、肩颈紧张、体态变差",
  "想穿得更显瘦、更显高、更得体",
  "想建立长期运动习惯",
  "想把训练、体型和穿搭一起优化"
];

export function TargetUsers() {
  return (
    <section className="bg-white">
      <div className="mx-auto max-w-6xl px-4 py-14">
        <div className="grid gap-8 md:grid-cols-[0.9fr_1.1fr] md:items-start">
          <div>
            <p className="text-sm font-semibold text-cyan-800">适合人群</p>
            <h2 className="mt-2 text-2xl font-semibold text-slate-950 md:text-3xl">像一份轻量版个人身体与形象优化报告</h2>
            <p className="mt-4 text-sm leading-7 text-slate-600">
              第一版采用规则引擎，不使用付费 AI API，不上传隐私数据。你的输入只在浏览器端处理，可临时保存在本机 localStorage 中。
            </p>
            <Button asChild className="mt-6">
              <Link href="/assessment">开始生成我的方案</Link>
            </Button>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {users.map((user) => (
              <div key={user} className="flex items-start gap-3 rounded-lg border bg-slate-50 p-4">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-cyan-700" />
                <p className="text-sm font-medium leading-6 text-slate-800">{user}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="mt-10 rounded-lg border bg-slate-50 p-4 text-sm leading-7 text-slate-600">
          本工具仅用于生活方式、运动习惯和穿搭建议，不构成医学诊断或治疗建议。
        </div>
      </div>
    </section>
  );
}
