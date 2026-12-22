import IconButton from "@/app/components/ui/IconButton";
import styles from "./SearchNav.module.css";

interface SearchNavProps {
  count: number;
  currentIndex: number;
  onMove: (step: 1 | -1) => void;
  onClose: () => void;
}

/** 검색하는 동안 입력창 자리에서 결과를 오간다. */
export default function SearchNav({
  count,
  currentIndex,
  onMove,
  onClose,
}: SearchNavProps) {
  return (
    <div className={styles.nav}>
      <p role="status">
        {count === 0 ? "찾는 글이 없어요" : `${count}개 중 ${currentIndex + 1}번째`}
      </p>
      {count > 1 && (
        <>
          <IconButton icon="up" label="이전 결과" onClick={() => onMove(-1)} />
          <IconButton icon="down" label="다음 결과" onClick={() => onMove(1)} />
        </>
      )}
      <IconButton icon="close" label="검색 끝내기" onClick={onClose} />
    </div>
  );
}
