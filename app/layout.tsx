import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "量化投资助手 | Quant Signal",
  description: "S&P 500 多因子量化信号系统 — 基于机器学习的选股因子分析平台",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-CN">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
      </head>
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
