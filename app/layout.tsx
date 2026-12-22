import type { Metadata, Viewport } from "next";
import Header from "./components/Header";
import LoginMark from "./components/session/LoginMark";
import PageMotion from "./components/motion/PageMotion";
import Toast from "./components/ui/Toast";
import QueryProvider from "./providers/QueryProvider";
import AuthGuard from "./providers/AuthGuard";
import { bodyFont, logoFont } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "citychat", template: "%s · citychat" },
  description:
    "강남역, 명동·을지로, 여의도의 지금 소식을 나누는 톡방. 교통, 먹거리, 행사 소식을 누구나 읽을 수 있어요.",
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
};

export default function MainLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // LoginMark가 html에 data-user를 붙이므로 서버에서 그린 것과 다를 수 있다.
    <html
      lang="ko"
      className={`${logoFont.variable} ${bodyFont.variable}`}
      suppressHydrationWarning
    >
      <body>
        <LoginMark />
        <QueryProvider>
          <AuthGuard>
            <Header />
            {children}
            <Toast />
            <PageMotion />
          </AuthGuard>
        </QueryProvider>
      </body>
    </html>
  );
}
