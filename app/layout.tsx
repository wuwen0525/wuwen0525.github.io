import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "鸟击防范与生物风险综合服务平台",
  description: "专业、科学、安全的鸟击防范与生物风险综合服务平台",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
