import styles from "./Lines.module.css";

const splitSentences = (text: string) =>
  text.replace(/([가-힣a-z][.?!]) /g, "$1\n").split("\n");

/** 한 문장을 한 줄에 쓴다. 문장이 여러 개면 문장마다 줄을 바꾼다. */
export default function Lines({ children }: { children: string }) {
  return splitSentences(children).map((sentence, index) => (
    <span key={index} className={styles.line}>
      {sentence}{" "}
    </span>
  ));
}
