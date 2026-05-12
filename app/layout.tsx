import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "BioFit Style AI",
  description: "基于身体数据的私人运动与穿搭方案"
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
