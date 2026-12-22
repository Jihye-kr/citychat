import type { ButtonHTMLAttributes } from "react";
import Icon, { type IconName } from "./Icon";
import styles from "./IconButton.module.css";

interface IconButtonProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "className"> {
  icon: IconName;
  label: string;
}

export default function IconButton({
  icon,
  label,
  type = "button",
  ...rest
}: IconButtonProps) {
  return (
    <button type={type} aria-label={label} className={styles.button} {...rest}>
      <Icon name={icon} />
    </button>
  );
}
