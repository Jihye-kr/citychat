import AreaArt from "@/app/components/ui/AreaArt";
import styles from "./EmptyRoom.module.css";

export default function EmptyRoom({ areaId }: { areaId?: string }) {
  return (
    <div className={styles.empty}>
      <h2>아직 글이 없어요</h2>
      <p>줄이 짧은 식당, 자리 있는 카페, 방금 본 행사를 기다리고 있어요.</p>
      {areaId && (
        <div className={styles.art}>
          <AreaArt areaId={areaId} />
        </div>
      )}
    </div>
  );
}
