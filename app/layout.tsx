import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "AI Premium Website Agent",
  description: "AI-powered premium website generator"
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-Hant">
      <body>{children}</body>
    </html>
  );
}
