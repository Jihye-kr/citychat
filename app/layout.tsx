import type { Metadata, Viewport } from "next";
import Header from "./components/Header";
import Toast from "./components/ui/Toast";
import QueryProvider from "./providers/QueryProvider";
import AuthGuard from "./providers/AuthGuard";
import { bodyFont, titleFont } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "citychat", template: "%s · citychat" },
  description:
    "강남역, 명동·을지로, 여의도에 있는 사람끼리 먹거리와 줄 소식을 나누는 채팅",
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
    <html lang="ko" className={`${titleFont.variable} ${bodyFont.variable}`}>
      <body>
        <QueryProvider>
          <AuthGuard>
            <Header />
            {children}
            <Toast />
          </AuthGuard>
        </QueryProvider>
      </body>
    </html>
  );
}
