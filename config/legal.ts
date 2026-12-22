/**
 * 가입할 때 동의받는 문서의 버전. 회원마다 동의한 버전을 저장한다.
 * app/(anon)/terms/content.ts의 내용을 고치면 해당 문서의 버전을 새로 정한다.
 */
export const LEGAL_VERSIONS = {
  terms: "draft-2026-12-22-3",
  privacy: "draft-2026-12-22-3",
} as const;
