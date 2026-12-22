import { splitByKeyword, splitByTag } from "./ParseTags";
import styles from "./MessageText.module.css";

// 메시지는 누구나 쓸 수 있으므로 HTML로 해석하지 않고 항상 글자로 출력한다.
export default function MessageText({
  content,
  keyword = "",
}: {
  content: string;
  /** 표시할 검색어 */
  keyword?: string;
}) {
  return (
    <span className={styles.text}>
      {splitByTag(content).map(({ text, isTag }, index) => (
        <span key={index} className={isTag ? styles.tag : undefined}>
          {splitByKeyword(text, keyword).map((part, partIndex) =>
            part.isMatch ? (
              <mark key={partIndex} className={styles.match}>
                {part.text}
              </mark>
            ) : (
              part.text
            )
          )}
        </span>
      ))}
    </span>
  );
}
