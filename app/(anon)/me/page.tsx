"use client";

import Link from "next/link";
import { useState } from "react";
import Friends from "@/app/components/friends/Friends";
import type { Placement } from "@/app/components/friends/geometry";
import TabPage from "@/app/components/layout/TabPage";
import Button from "@/app/components/ui/Button";
import Dialog from "@/app/components/ui/Dialog";
import Icon, { type IconName } from "@/app/components/ui/Icon";
import Lines from "@/app/components/ui/Lines";
import { useSignout } from "@/app/hooks/useSignout";
import { useUserStore } from "@/app/stores/useUserStore";
import { AREAS } from "@/config/areas";
import PassCard from "./components/PassCard";
import styles from "./page.module.css";

interface MenuLink {
  href: string;
  icon: IconName;
  label: string;
  description?: string;
}

const ME: Placement[] = [
  { id: "cloud", x: 194, y: 8, scale: 1.2, mood: "happy", shoulders: [205, 205] },
];

const LINKS: MenuLink[] = [
  { href: "/me/chats", icon: "chat", label: "내가 쓴 글" },
  {
    href: "/me/account",
    icon: "edit",
    label: "계정 관리",
    description: "닉네임, 비밀번호, 숨긴 사람",
  },
  { href: "/location", icon: "locate", label: "위치 정보 안내" },
  { href: "/terms", icon: "doc", label: "약관과 개인정보" },
];

const ADMIN_LINK: MenuLink = {
  href: "/admin",
  icon: "report",
  label: "신고 확인",
};

export default function MePage() {
  const user = useUserStore((state) => state.user);
  const { mutate: signout, isPending } = useSignout();
  const [isSignoutOpen, setIsSignoutOpen] = useState(false);

  // 로그인하지 않았으면 AuthGuard가 로그인 화면으로 보낸다.
  if (!user) return null;

  const links = user.userRole === "admin" ? [...LINKS, ADMIN_LINK] : LINKS;

  return (
    <TabPage>
      <h1>{user.nickname}</h1>
      <div className={styles.friend}>
        <Friends width={390} height={264} friends={ME} />
      </div>

      <div className={styles.sheet}>
        <div className={styles.passes}>
          {AREAS.map((area) => (
            <PassCard key={area.id} area={area} />
          ))}
        </div>
        <p className={styles.noPass}>
          <Lines>
            지금은 입장권이 없어요. 동네 안에서 받으면 24시간 동안 쓸 수 있어요.
          </Lines>
        </p>

        <ul className={styles.menu}>
          {links.map(({ href, icon, label, description }) => (
            <li key={href}>
              <Link href={href} className={styles.item}>
                <Icon name={icon} />
                <span className={styles.label}>{label}</span>
                {description && <small>{description}</small>}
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
      </div>

      {isSignoutOpen && (
        <Dialog
          friend={{ id: "cloud", mood: "sad" }}
          title="로그아웃할까요?"
          description="다시 소식을 올리려면 로그인해야 해요."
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
