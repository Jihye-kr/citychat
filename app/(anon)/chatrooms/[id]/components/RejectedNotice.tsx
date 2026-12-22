import Icon from "@/app/components/ui/Icon";
import styles from "./RejectedNotice.module.css";

/** 욕설이 있어 보내지 못한 글을 입력창에 되돌린 뒤 이유를 알린다. */
export default function RejectedNotice() {
  return (
    <div role="alert" className={styles.notice}>
      <Icon name="warn" size={18} />
      <div>
        <p className={styles.title}>보낼 수 없는 말이 들어 있어요</p>
        <p>고쳐서 다시 보내 주세요. 쓴 글은 그대로 있어요.</p>
      </div>
    </div>
  );
}
