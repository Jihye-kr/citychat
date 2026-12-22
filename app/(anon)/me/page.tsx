"use client";

import Link from "next/link";
import { useState } from "react";
import TabPage from "@/app/components/layout/TabPage";
import Button from "@/app/components/ui/Button";
import Dialog from "@/app/components/ui/Dialog";
import Icon, { type IconName } from "@/app/components/ui/Icon";
import { useSignout } from "@/app/hooks/useSignout";
import { useUserStore } from "@/app/stores/useUserStore";
import { AREAS } from "@/config/areas";
import PassCard from "./components/PassCard";
import styles from "./page.module.css";

const LINKS: {
  href: string;
  icon: IconName;
  label: string;
  description?: string;
}[] = [
  {
    href: "/me/account",
    icon: "edit",
    label: "계정 관리",
    description: "닉네임과 비밀번호",
  },
  { href: "/location", icon: "locate", label: "위치 정보 안내" },
  { href: "/terms", icon: "doc", label: "약관과 개인정보" },
];

export default function MePage() {
  const user = useUserStore((state) => state.user);
  const { mutate: signout, isPending } = useSignout();
  const [isSignoutOpen, setIsSignoutOpen] = useState(false);

  // 로그인하지 않았으면 AuthGuard가 로그인 화면으로 보낸다.
  if (!user) return null;

  return (
    <TabPage>
      <h1 className={styles.nickname}>{user.nickname}</h1>
      <p className={styles.userId}>{user.userId}</p>

      <div className={styles.passes}>
        {AREAS.map((area) => (
          <PassCard key={area.id} area={area} />
        ))}
      </div>

      <ul className={styles.menu}>
        {LINKS.map(({ href, icon, label, description }) => (
          <li key={href}>
            <Link href={href} className={styles.item}>
              <Icon name={icon} />
              <span className={styles.label}>
                {label}
                {description && <small>{description}</small>}
              </span>
              <Icon name="next" size={18} />
            </Link>
          </li>
        ))}
        <li>
          <button
            type="button"
            className={styles.item}
            onClick={() => setIsSignoutOpen(true)}
          >
            <Icon name="logout" />
            로그아웃
          </button>
        </li>
      </ul>

      {isSignoutOpen && (
        <Dialog
          icon="logout"
          title="로그아웃할까요?"
          description="다시 들어와 글을 쓰려면 로그인해야 해요."
          onClose={() => setIsSignoutOpen(false)}
          actions={
            <>
              <Button variant="line" onClick={() => setIsSignoutOpen(false)}>
                취소
              </Button>
              <Button onClick={() => signout()} disabled={isPending}>
                로그아웃
              </Button>
            </>
          }
        />
      )}
    </TabPage>
  );
}
