import type { ReactNode } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function FormSection({
  index,
  title,
  description,
  children
}: {
  index: number;
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <Card className="bg-white">
      <CardHeader className="border-b bg-slate-50/70">
        <CardTitle className="flex items-center gap-3 text-base">
          <span className="flex h-7 w-7 items-center justify-center rounded-md bg-slate-950 text-sm text-white">
            {index}
          </span>
          {title}
        </CardTitle>
        {description ? <p className="text-sm leading-6 text-slate-500">{description}</p> : null}
      </CardHeader>
      <CardContent className="pt-5">{children}</CardContent>
    </Card>
  );
}
