import Link from "next/link";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import Icon, { type IconName } from "./Icon";
import styles from "./Button.module.css";

interface LookProps {
  variant?: "main" | "line" | "danger";
  icon?: IconName;
  wide?: boolean;
  children: ReactNode;
}

function look({ variant = "main", wide }: Omit<LookProps, "children">) {
  return [styles.button, styles[variant], wide && styles.wide]
    .filter(Boolean)
    .join(" ");
}

export default function Button({
  variant,
  icon,
  wide,
  children,
  type = "button",
  ...rest
}: LookProps & Omit<ButtonHTMLAttributes<HTMLButtonElement>, "className">) {
  return (
    <button type={type} className={look({ variant, wide })} {...rest}>
      {icon && <Icon name={icon} size={18} />}
      {children}
    </button>
  );
}

export function ButtonLink({
  variant,
  icon,
  wide,
  children,
  href,
}: LookProps & { href: string }) {
  return (
    <Link href={href} className={look({ variant, wide })}>
      {icon && <Icon name={icon} size={18} />}
      {children}
    </Link>
  );
}
