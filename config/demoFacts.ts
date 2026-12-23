/** 기사와 안내에서 직접 확인한 사실. 문장을 옮기지 않고 사실만 적는다. */
export interface CheckedFact {
  areaId: string;
  /** 이 날짜부터 이 날짜까지만 대화에 쓴다(한국 날짜). */
  from: string;
  until: string;
  text: string;
  /** 확인용. 대화에는 나오지 않는다. */
  source: string;
}

export const CHECKED_FACTS: readonly CheckedFact[] = [
  {
    areaId: "gangnam-station",
    from: "2026-12-18",
    until: "2026-12-26",
    text: "강남역 11번 출구 앞 강남스퀘어에 연말 포토 존이 있다. 12월 26일까지다.",
    source: "https://visitgangnam.net/events/gangnam-art-seoul-art-show-2026",
  },
  {
    areaId: "gangnam-station",
    from: "2026-12-15",
    until: "2026-12-23",
    text: "강남구 갤러리와 미술관 14곳을 도는 스탬프 투어가 12월 23일까지 열린다. 스티커를 3개 이상 모으면 서울아트쇼 입장권을 선착순으로 준다.",
    source: "https://visitgangnam.net/events/gangnam-art-seoul-art-show-2026",
  },
  {
    areaId: "gangnam-station",
    from: "2026-12-01",
    until: "2027-01-10",
    text: "양주에서 신논현역으로 오는 광역버스 신설이 확정됐다. 개통은 2027년 하반기 이후다.",
    source: "https://www.tournews21.com/news/articleView.html?idxno=149570",
  },
  {
    areaId: "gangnam-station",
    from: "2026-12-01",
    until: "2027-01-10",
    text: "동탄에서 강남역으로 오는 광역버스 노선 신설이 확정됐다.",
    source: "https://go.seoul.co.kr/news/newsView.php?id=20261201500017",
  },
  {
    areaId: "myeongdong-euljiro",
    from: "2026-11-06",
    until: "2027-01-31",
    text: "명동 신세계백화점 본점 외벽 신세계스퀘어에서 크리스마스 영상을 매일 저녁부터 자정까지 튼다. 길이는 3분 40초이고 곰이 풍선배를 타고 가는 이야기다. 1월 말까지다.",
    source: "https://www.thefairnews.co.kr/news/articleView.html?idxno=93067",
  },
  {
    areaId: "myeongdong-euljiro",
    from: "2026-12-11",
    until: "2027-01-31",
    text: "서울빛초롱축제가 청계광장부터 삼일교까지 청계천에서 열린다. 매일 저녁 6시부터 밤 11시까지이고 무료다. 1월 31일까지다.",
    source: "https://www.vegannews.co.kr/news/article.html?no=414131",
  },
  {
    areaId: "myeongdong-euljiro",
    from: "2026-12-18",
    until: "2027-02-09",
    text: "서울광장 스케이트장이 열렸다. 1시간에 1,000원이고 스케이트화 대여가 들어 있다. 일~목은 오전 10시부터 밤 9시 30분까지, 금·토는 다음 날 0시 30분까지다. 2월 9일까지다.",
    source: "https://www.vegannews.co.kr/news/article.html?no=414131",
  },
  {
    areaId: "yeouido",
    from: "2026-12-19",
    until: "2026-12-27",
    text: "여의도한강공원 이벤트광장에 큰 돔 두 개가 있다. 하나는 꽃신과 복주머니로 꾸민 트리가 있는 포토 돔, 하나는 떡과 전통 음료를 맛보는 휴식 돔이다. 12월 27일까지다.",
    source: "https://www.segye.com/newsView/20261216509521",
  },
  {
    areaId: "yeouido",
    from: "2026-12-16",
    until: "2027-02-14",
    text: "여의도한강공원 눈썰매장은 12월 24일에 열어 2월 14일까지 한다. 슬로프 길이는 90m다.",
    source: "https://www.segye.com/newsView/20261216509521",
  },
  {
    areaId: "yeouido",
    from: "2026-12-16",
    until: "2026-12-27",
    text: "12월 26일과 27일에 여의도한강공원에서 연날리기 행사인 한강바람축제가 열린다.",
    source: "https://www.segye.com/newsView/20261216509521",
  },
  {
    areaId: "yeouido",
    from: "2026-11-10",
    until: "2026-12-31",
    text: "더현대 서울 5층 사운즈포레스트에 1985년 뉴욕 거리처럼 꾸민 크리스마스 마을이 있다. 매일 오전 10시 30분부터 저녁 7시 30분까지이고, 온라인 예약은 끝나서 현장 대기로 들어간다. 12월 31일까지다.",
    source: "https://popga.co.kr/popup/15537",
  },
];
