//태그 추출 함수
export function parseTags(content: string): string[] {
  const tagPattern = /#([a-zA-Z0-9가-힣]+)/g; // # + 한글과 영문, 숫자 + shiftbar
  const tags: string[] = [];

  let match;
  while ((match = tagPattern.exec(content))) {
    tags.push(match[1]);
  }
  return tags;
}

//태그와 일반 글자를 나누는 함수
export function splitByTag(content: string): { text: string; isTag: boolean }[] {
  return content
    .split(/(#[a-zA-Z0-9가-힣]+)/)
    .map((text, index) => ({ text, isTag: index % 2 === 1 }))
    .filter(({ text }) => text !== "");
}

//검색어와 같은 부분을 나누는 함수 (대소문자 무시)
export function splitByKeyword(
  text: string,
  keyword: string
): { text: string; isMatch: boolean }[] {
  if (!keyword) return [{ text, isMatch: false }];

  const escaped = keyword.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return text
    .split(new RegExp(`(${escaped})`, "i"))
    .map((part, index) => ({ text: part, isMatch: index % 2 === 1 }))
    .filter((part) => part.text !== "");
}
