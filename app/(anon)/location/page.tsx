import type { Metadata } from "next";
import SubPage from "@/app/components/layout/SubPage";
import { ButtonLink } from "@/app/components/ui/Button";
import Icon, { type IconName } from "@/app/components/ui/Icon";
import styles from "./page.module.css";

export const metadata: Metadata = { title: "위치 정보 안내" };

const FACTS: { icon: IconName; title: string; description: string }[] = [
  {
    icon: "locate",
    title: "들어갈 때 한 번만 확인해요",
    description: "계속 따라다니며 확인하지 않아요.",
  },
  {
    icon: "pin",
    title: "구역 이름만 보내요",
    description:
      "이 기기가 어느 구역인지 계산하고, 서버에는 그 구역만 전해요.",
  },
  {
    icon: "ticket",
    title: "입장권은 24시간 뒤 사라져요",
    description: "언제 어느 구역에 들어갔는지 기록으로 남기지 않아요.",
  },
  {
    icon: "read",
    title: "허용하지 않아도 읽을 수 있어요",
    description: "글쓰기만 위치 확인이 필요해요.",
  },
];

export default function LocationPage() {
  return (
    <SubPage title="위치 정보 안내">
      <h2 className={styles.title}>좌표는 이 기기 밖으로 나가지 않아요</h2>
      <ul className={styles.facts}>
        {FACTS.map(({ icon, title, description }) => (
          <li key={title}>
            <Icon name={icon} />
            <div>
              <h3>{title}</h3>
              <p>{description}</p>
            </div>
          </li>
        ))}
      </ul>
      <div>
        <ButtonLink variant="line" href="/">
          구역으로 돌아가기
        </ButtonLink>
      </div>
    </SubPage>
  );
}
