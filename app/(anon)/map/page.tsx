import type { Metadata } from "next";
import AreaMap from "./components/AreaMap";
import LocatedMap from "./components/LocatedMap";
import { OVERVIEW } from "./mapData";

export const metadata: Metadata = { title: "동네 지도" };

export default function OverviewPage() {
  const { center, width, height, scale } = OVERVIEW;
  // 도형은 서버에서 그려 보내므로, 브라우저는 내 위치를 겹칠 때 쓸 숫자만 받는다.
  return (
    <LocatedMap map={<AreaMap />} view={{ center, width, height, scale }} />
  );
}
