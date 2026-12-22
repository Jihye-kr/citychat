import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getRoomFriend } from "@/app/components/area/rooms";
import Avatar from "@/app/components/friends/Avatar";
import { ButtonLink } from "@/app/components/ui/Button";
import { AREAS, getAreaById } from "@/config/areas";
import AreaMap from "../components/AreaMap";
import MapPage from "../components/MapPage";
import styles from "../components/MapPage.module.css";

interface PageProps {
  params: Promise<{ areaId: string }>;
}

export const generateStaticParams = () =>
  AREAS.map(({ id }) => ({ areaId: id }));

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const area = getAreaById((await params).areaId);
  return { title: area && `${area.name} 지도` };
}

/** 동네 하나를 크게 보는 지도 */
export default async function AreaMapPage({ params }: PageProps) {
  const area = getAreaById((await params).areaId);
  if (!area) notFound();
  const { friend, mood } = getRoomFriend(area.roomId);

  return (
    <MapPage title={area.name} map={<AreaMap areaId={area.id} />}>
      <div className={styles.title}>
        <Avatar look={{ id: friend, mood }} size={54} />
        <div>
          <h2>{area.name}</h2>
          <p className={styles.lead}>선 안쪽에서 소식을 올릴 수 있어요.</p>
        </div>
      </div>
      <ButtonLink wide href={`/chatrooms/${area.roomId}`}>
        대화 읽기
      </ButtonLink>
    </MapPage>
  );
}
