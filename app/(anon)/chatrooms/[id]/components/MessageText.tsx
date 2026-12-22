import { Fragment } from "react";
import { splitByTag } from "./ParseTags";
import styles from "./MessageText.module.css";

// 메시지는 누구나 쓸 수 있으므로 HTML로 해석하지 않고 항상 글자로 출력한다.
export default function MessageText({ content }: { content: string }) {
  return (
    <span className={styles.text}>
      {splitByTag(content).map((part, index) =>
        part.isTag ? (
          <span key={index} className={styles.tag}>
            {part.text}
          </span>
        ) : (
          <Fragment key={index}>{part.text}</Fragment>
        )
      )}
    </span>
  );
}
