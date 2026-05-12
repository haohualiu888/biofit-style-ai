import Link from "next/link";
import { Activity } from "lucide-react";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2 text-base font-semibold text-slate-950">
          <span className="flex h-8 w-8 items-center justify-center rounded-md bg-slate-950 text-white">
            <Activity className="h-4 w-4" />
          </span>
          BioFit Style AI
        </Link>
        <Link href="/assessment" className="text-sm font-medium text-slate-600 hover:text-slate-950">
          开始测评
        </Link>
      </div>
    </header>
  );
}
