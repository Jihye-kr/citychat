"use client";

import { useLayoutEffect } from "react";
import { type SessionUser, useUserStore } from "@/app/stores/useUserStore";

// 화면이 그려지기 전에 useUserStore가 남긴 값을 읽는다.
const SCRIPT = `try {
  const { user } = JSON.parse(localStorage.getItem("user-storage")).state;
  if (user) document.documentElement.dataset.user = user.isDemoGuest ? "demo" : user.userRole;
} catch {}`;

const mark = (user: SessionUser | null) => {
  if (user)
    document.documentElement.dataset.user = user.isDemoGuest
      ? "demo"
      : user.userRole;
  else delete document.documentElement.dataset.user;
};

/**
 * 미리 만들어 둔 화면은 누가 보는지 모르므로, html에 data-user를 붙여 CSS가 고르게 한다.
 * 값은 로그인한 사용자의 역할이고 테스트 유저면 demo, 로그인하지 않았으면 없다.
 */
export default function LoginMark() {
  useLayoutEffect(() => {
    mark(useUserStore.getState().user);
    return useUserStore.subscribe(({ user }) => mark(user));
  }, []);

  return <script dangerouslySetInnerHTML={{ __html: SCRIPT }} />;
}
