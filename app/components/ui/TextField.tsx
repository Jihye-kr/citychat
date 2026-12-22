import type { InputHTMLAttributes, ReactNode } from "react";
import Icon from "./Icon";
import styles from "./TextField.module.css";

interface TextFieldProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "className" | "id"> {
  id: string;
  label: string;
  error?: string;
  /** 오류가 없을 때 입력칸 아래에 보이는 안내 */
  hint?: string;
  /** 입력칸 오른쪽에 붙는 버튼 */
  action?: ReactNode;
}

export default function TextField({
  id,
  label,
  error,
  hint,
  action,
  ...rest
}: TextFieldProps) {
  const messageId = `${id}-message`;

  return (
    <div className={styles.field}>
      <label htmlFor={id} className={styles.label}>
        {label}
      </label>
      <div className={styles.row}>
        <input
          id={id}
          className={styles.input}
          aria-invalid={Boolean(error)}
          aria-describedby={error || hint ? messageId : undefined}
          {...rest}
        />
        {action}
      </div>
      <p
        id={messageId}
        role="status"
        className={error ? styles.error : styles.hint}
      >
        {error && <Icon name="warn" size={18} />}
        {error || hint}
      </p>
    </div>
  );
}
