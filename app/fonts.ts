import { IBM_Plex_Sans_KR, Orbit } from "next/font/google";

// 한글 글꼴은 조각이 많아 미리 받지 않고, 화면에 쓰인 글자가 있는 조각만 받는다.
export const logoFont = Orbit({
  weight: "400",
  display: "swap",
  preload: false,
  variable: "--font-orbit",
});

export const bodyFont = IBM_Plex_Sans_KR({
  weight: ["400", "500", "600"],
  display: "swap",
  preload: false,
  variable: "--font-plex",
});
