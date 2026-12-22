"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import Icon, { type IconName } from "./ui/Icon";

interface NavLink {
  href: string;
  label: string;
  icon: IconName;
  showFor?: "member" | "guest";
}

export default function NavLinks({ iconSize }: { iconSize: number }) {
  const pathname = usePathname();

  // 로그인했을 때와 아닐 때의 메뉴를 모두 그려 두고, 보일 것은 globals.css가 고른다.
  const links: NavLink[] = [
    { href: "/", label: "톡방", icon: "home" },
    { href: "/me/chats", label: "내가 쓴 글", icon: "chat" },
    { href: "/me", label: "내 정보", icon: "user", showFor: "member" },
    { href: "/signin", label: "로그인", icon: "user", showFor: "guest" },
  ];

  return links.map(({ href, label, icon, showFor }) => (
    <Link
      key={href}
      href={href}
      data-show-for={showFor}
      aria-current={pathname === href ? "page" : undefined}
    >
      <Icon name={icon} size={iconSize} />
      {label}
    </Link>
  ));
}
