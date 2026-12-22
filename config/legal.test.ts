import { createHash } from "node:crypto";
import { expect, it } from "vitest";
import { PRIVACY, TERMS, type Clause } from "@/app/(anon)/terms/content";
import { LEGAL_VERSIONS } from "./legal";

const hash = (clauses: Clause[]) =>
  createHash("sha256").update(JSON.stringify(clauses)).digest("hex").slice(0, 12);

// 실패하면 문서 내용이 바뀐 것이다. config/legal.ts의 버전을 새로 정하고
// 아래 버전과 해시를 함께 고친다. 그래야 누가 어떤 내용에 동의했는지 알 수 있다.
it("약관과 처리방침의 내용이 바뀌면 버전도 바뀐다", () => {
  expect({
    terms: [LEGAL_VERSIONS.terms, hash(TERMS)],
    privacy: [LEGAL_VERSIONS.privacy, hash(PRIVACY)],
  }).toEqual({
    terms: ["draft-2026-12-22-3", "7945cb258f37"],
    privacy: ["draft-2026-12-22-3", "c16529187372"],
  });
});
