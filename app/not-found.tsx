import TabPage from "./components/layout/TabPage";
import AreaArt from "./components/ui/AreaArt";
import { ButtonLink } from "./components/ui/Button";
import styles from "./not-found.module.css";

export default function NotFound() {
  return (
    <TabPage>
      <h1 className={styles.title}>이 골목에는 아무것도 없어요</h1>
      <p className={styles.lead}>주소가 바뀌었거나 없는 페이지예요.</p>
      <div>
        <ButtonLink href="/" icon="home">
          구역 목록으로
        </ButtonLink>
      </div>
      <div className={styles.art}>
        <AreaArt areaId="myeongdong-euljiro" />
      </div>
    </TabPage>
  );
}
