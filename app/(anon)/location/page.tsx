import type { Metadata } from "next";
import SubPage from "@/app/components/layout/SubPage";
import { ButtonLink } from "@/app/components/ui/Button";
import Stage from "@/app/components/friends/Stage";
import Hero from "@/app/components/ui/Hero";
import Icon, { type IconName } from "@/app/components/ui/Icon";
import Lines from "@/app/components/ui/Lines";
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
    title: "동네 이름만 보내요",
    description:
      "서버에는 지금 있는 동네만 전해요. 좌표는 이 기기 밖으로 보내지 않아요.",
  },
  {
    icon: "ticket",
    title: "입장권은 24시간 뒤 사라져요",
    description: "어디에 들어갔는지 기록하지 않아요.",
  },
  {
    icon: "read",
    title: "허용하지 않아도 읽을 수 있어요",
    description: "소식을 올릴 때만 위치 확인이 필요해요.",
  },
];

export default function LocationPage() {
  return (
    <SubPage
      title="위치 정보 안내"
      backdrop={
        <Stage friend="cloud" mood="smile" height={190} scale={1} />
      }
    >
      <Hero title="좌표는 보내지 않아요" />
      <ul className={styles.facts}>
        {FACTS.map(({ icon, title, description }) => (
          <li key={title}>
            <Icon name={icon} />
            <div>
              <h3>{title}</h3>
              <p>
                <Lines>{description}</Lines>
              </p>
            </div>
          </li>
        ))}
      </ul>
      <div>
        <ButtonLink href="/">톡방으로 돌아가기</ButtonLink>
      </div>
    </SubPage>
  );
}
