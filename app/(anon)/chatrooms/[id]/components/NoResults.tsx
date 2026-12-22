import Stage from "@/app/components/friends/Stage";
import Button from "@/app/components/ui/Button";
import Lines from "@/app/components/ui/Lines";
import styles from "./EmptyRoom.module.css";

/** 찾는 글이 없을 때 */
export default function NoResults({
  keyword,
  onAsk,
}: {
  keyword: string;
  /** 톡방에 물어보러 간다. 글을 쓸 수 없으면 넘기지 않는다. */
  onAsk?: () => void;
}) {
  return (
    <div className={styles.empty}>
      <div className={styles.text}>
        <h2 className={styles.title}>‘{keyword}’ 소식은 아직 없어요</h2>
        <p className={styles.lead}>
          <Lines>
            {onAsk
              ? "다른 말로 찾거나 톡방에 물어보세요."
              : "다른 말로 찾아보세요."}
          </Lines>
        </p>
        {onAsk && <Button onClick={onAsk}>물어보기</Button>}
      </div>
      <Stage friend="trial" mood="hmm" />
    </div>
  );
}
