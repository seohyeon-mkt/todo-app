import type { Metadata } from "next";
import "./styles/fonts.css";
import "./styles/tokens.css";
import "./styles/app.css";

export const metadata: Metadata = {
  title: "todo · 오늘 할 일에 집중하세요",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ko" suppressHydrationWarning>
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
