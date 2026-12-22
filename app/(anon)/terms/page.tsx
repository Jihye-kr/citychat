import type { Metadata } from "next";
import SubPage from "@/app/components/layout/SubPage";
import Lines from "@/app/components/ui/Lines";
import { PRIVACY, TERMS, type Clause } from "./content";
import styles from "./page.module.css";

export const metadata: Metadata = { title: "약관과 개인정보" };

export default function TermsPage() {
  return (
    <SubPage title="약관과 개인정보">
      <p className={styles.draft}>
        <Lines>
          공개하기 전에 확인하고 있는 초안이에요. 시행일과 문의처는 공개할 때
          적어요.
        </Lines>
      </p>
      <Document id="terms" title="이용약관" clauses={TERMS} />
      <Document id="privacy" title="개인정보 처리방침" clauses={PRIVACY} />
    </SubPage>
  );
}

function Document({
  id,
  title,
  clauses,
}: {
  id: string;
  title: string;
  clauses: Clause[];
}) {
  return (
    <section id={id} className={styles.document}>
      <h2>{title}</h2>
      {clauses.map(({ heading, body }, index) => (
        <div key={heading} className={styles.clause}>
          <h3>
            {index + 1}. {heading}
          </h3>
          <p>
            <Lines>{body}</Lines>
          </p>
        </div>
      ))}
    </section>
  );
}
