"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useUserStore } from "@/app/stores/useUserStore";
import Icon, { type IconName } from "./ui/Icon";

export default function NavLinks({ iconSize }: { iconSize: number }) {
  const pathname = usePathname();
  const isLoggedIn = useUserStore((state) => state.user !== null);

  const links: { href: string; label: string; icon: IconName }[] = [
    { href: "/", label: "톡방", icon: "home" },
    { href: "/me/chats", label: "내가 쓴 글", icon: "chat" },
    isLoggedIn
      ? { href: "/me", label: "내 정보", icon: "user" }
      : { href: "/signin", label: "로그인", icon: "user" },
  ];

  return links.map(({ href, label, icon }) => (
    <Link
      key={href}
      href={href}
      aria-current={pathname === href ? "page" : undefined}
    >
      <Icon name={icon} size={iconSize} />
      {label}
    </Link>
  ));
}
