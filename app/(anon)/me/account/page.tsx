"use client";

import { useState } from "react";
import SubPage from "@/app/components/layout/SubPage";
import Button from "@/app/components/ui/Button";
import Lines from "@/app/components/ui/Lines";
import { useHiddenUsers } from "@/app/hooks/useHiddenUsers";
import { useUserStore } from "@/app/stores/useUserStore";
import HiddenUserList from "./components/HiddenUserList";
import NicknameChangeModal from "./components/NicknameChangeModal";
import PasswordChangeModal from "./components/PasswordChangeModal";
import WithdrawModal from "./components/WithdrawModal";
import styles from "./page.module.css";

export default function AccountPage() {
  const user = useUserStore((state) => state.user);
  const { isLoading: isHiddenLoading } = useHiddenUsers();
  const [openModal, setOpenModal] = useState<
    "nickname" | "password" | "withdraw" | null
  >(null);
  const closeModal = () => setOpenModal(null);

  // 로그인하지 않았으면 AuthGuard가 로그인 화면으로 보낸다.
  if (!user) return null;

  if (user.isDemoGuest) {
    return (
      <SubPage title="계정 관리">
        <p>
          <Lines>
            테스트 유저는 닉네임과 비밀번호를 바꿀 수 없어요. 로그아웃하면 끝나요.
          </Lines>
        </p>
        <HiddenUserList />
      </SubPage>
    );
  }

  return (
    <SubPage title="계정 관리">
      <dl>
        <div className={styles.row}>
          <div>
            <dt>닉네임</dt>
            <dd>{user.nickname}</dd>
          </div>
          <Button variant="line" onClick={() => setOpenModal("nickname")}>
            바꾸기
          </Button>
        </div>
        <div className={styles.row}>
          <div>
            <dt>아이디</dt>
            <dd>{user.userId}</dd>
          </div>
        </div>
        <div className={styles.row}>
          <div>
            <dt>이메일</dt>
            <dd>{user.email}</dd>
          </div>
        </div>
        <div className={styles.row}>
          <div>
            <dt>비밀번호</dt>
            <dd aria-label="가려져 있음">••••••••</dd>
          </div>
          <Button variant="line" onClick={() => setOpenModal("password")}>
            바꾸기
          </Button>
        </div>
      </dl>
      <HiddenUserList />
      {/* 위 목록의 길이가 정해진 뒤에 보여줘서, 누르려는 순간 밀리지 않게 한다. */}
      {!isHiddenLoading && (
        <button
          type="button"
          className={styles.withdraw}
          onClick={() => setOpenModal("withdraw")}
        >
          회원 탈퇴
        </button>
      )}

      {openModal === "nickname" && (
        <NicknameChangeModal
          currentNickname={user.nickname}
          onClose={closeModal}
        />
      )}
      {openModal === "password" && <PasswordChangeModal onClose={closeModal} />}
      {openModal === "withdraw" && <WithdrawModal onClose={closeModal} />}
    </SubPage>
  );
}
