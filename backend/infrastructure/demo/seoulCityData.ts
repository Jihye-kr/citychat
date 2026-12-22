import type { DemoFact } from "@/backend/domain/entities/DemoChat";
import type { DemoArea } from "@/config/demo";

// 서울 열린데이터광장 "서울시 실시간 도시데이터". 인증키는 무료로 받는다.
// https://data.seoul.go.kr/dataList/OA-21285/A/1/datasetView.do
const TIMEOUT_MS = 10_000;
const MAX_ITEMS = 5;

type Row = Record<string, unknown>;

// 항목이 하나면 배열이 아니라 객체로, 없으면 빈 문자열로 올 때가 있다.
const toRows = (value: unknown): Row[] =>
  (Array.isArray(value) ? value : [value]).filter(
    (row): row is Row => typeof row === "object" && row !== null
  );

const text = (value: unknown): string =>
  typeof value === "string" || typeof value === "number"
    ? String(value).replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim()
    : "";

/** 응답에서 대화에 쓸 사실만 고른다. 없는 항목은 건너뛴다. */
export function readCityData(
  place: string,
  data: Row,
  keywords: readonly string[]
): string[] {
  const facts: string[] = [];

  const people = toRows(data.LIVE_PPLTN_STTS)[0];
  if (text(people?.AREA_CONGEST_LVL)) {
    facts.push(`지금 ${place}의 사람 수: ${text(people.AREA_CONGEST_LVL)}`);
  }

  const road = toRows(toRows(data.ROAD_TRAFFIC_STTS)[0]?.AVG_ROAD_DATA)[0];
  if (text(road?.ROAD_TRAFFIC_IDX)) {
    facts.push(`지금 ${place} 주변 도로: ${text(road.ROAD_TRAFFIC_IDX)}`);
  }

  const weather = toRows(data.WEATHER_STTS)[0];
  if (text(weather?.TEMP)) {
    const parts = [
      `기온 ${text(weather.TEMP)}도`,
      text(weather.SENSIBLE_TEMP) && `체감 ${text(weather.SENSIBLE_TEMP)}도`,
      text(weather.PCP_MSG),
      text(weather.PM10_INDEX) && `미세먼지 ${text(weather.PM10_INDEX)}`,
    ];
    facts.push(`지금 ${place} 날씨: ${parts.filter(Boolean).join(", ")}`);
  }

  for (const row of toRows(data.ACDNT_CNTRL_STTS).slice(0, MAX_ITEMS)) {
    const info = text(row.ACDNT_INFO);
    if (!info) continue;
    const until = text(row.EXP_CLR_DT);
    facts.push(
      `${place} 주변 교통 통제: ${info}${until && ` (${until}까지 예정)`}`
    );
  }

  for (const row of toRows(data.EVENT_STTS).slice(0, MAX_ITEMS)) {
    if (!text(row.EVENT_NM)) continue;
    facts.push(
      `${place} 행사: ${[row.EVENT_NM, row.EVENT_PLACE, row.EVENT_PERIOD]
        .map(text)
        .filter(Boolean)
        .join(", ")}`
    );
  }

  // 뉴스는 서울 전체 소식이라, 동네 이름이 든 것만 쓴다.
  facts.push(
    ...toRows(data.LIVE_YNA_NEWS)
      .map((row) => Object.values(row).map(text).filter(Boolean).join(" "))
      .filter((news) => keywords.some((keyword) => news.includes(keyword)))
      .slice(0, MAX_ITEMS)
      .map((news) => `뉴스: ${news.slice(0, 400)}`)
  );
  return facts;
}

async function fetchPlace(
  key: string,
  place: string,
  keywords: readonly string[]
): Promise<DemoFact[]> {
  const res = await fetch(
    `http://openapi.seoul.go.kr:8088/${key}/json/citydata/1/5/${encodeURIComponent(place)}`,
    { cache: "no-store", signal: AbortSignal.timeout(TIMEOUT_MS) }
  );
  const body = await res.json();
  if (!body?.CITYDATA) {
    throw new Error(`서울 도시데이터 ${res.status}: ${JSON.stringify(body?.RESULT)}`);
  }
  return readCityData(place, body.CITYDATA, keywords).map((fact) => ({
    text: fact,
    source: `서울시 실시간 도시데이터: ${place}`,
  }));
}

/** 동네의 지금 상황. 키가 없거나 응답이 없으면 그만큼 빼고 돌려준다. */
export async function getSeoulCityFacts(area: DemoArea): Promise<DemoFact[]> {
  const key = process.env.SEOUL_OPEN_API_KEY;
  if (!key) return [];

  const results = await Promise.allSettled(
    area.places.map((place) => fetchPlace(key, place, area.keywords))
  );
  return results.flatMap((result) => {
    if (result.status === "fulfilled") return result.value;
    // 오류 내용에 주소가 들어 있으면 키가 기록에 남으므로 메시지만 남긴다.
    const { message } = result.reason as Error;
    console.error("서울 도시데이터 실패:", message.replaceAll(key, "***"));
    return [];
  });
}
