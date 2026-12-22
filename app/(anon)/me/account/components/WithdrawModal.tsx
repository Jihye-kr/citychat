"use client";

import { useState } from "react";
import Button from "@/app/components/ui/Button";
import Dialog from "@/app/components/ui/Dialog";
import TextField from "@/app/components/ui/TextField";
import { useWithdraw } from "@/app/hooks/useWithdraw";
import styles from "./modal.module.css";

export default function WithdrawModal({ onClose }: { onClose: () => void }) {
  const { mutate: withdraw, isPending, error, reset } = useWithdraw();
  const [password, setPassword] = useState("");

  return (
    <Dialog
      friend={{ id: "cloud", mood: "sad" }}
      title="citychat을 탈퇴할까요?"
      description="쓴 글은 남아요. 이름은 ‘탈퇴한 사용자’로 바뀌어요. 계정은 되돌릴 수 없어요."
      onClose={onClose}
      actions={
        <>
          <Button variant="line" onClick={onClose} disabled={isPending}>
            취소
          </Button>
          <Button
            variant="danger"
            onClick={() => withdraw(password)}
            disabled={isPending || !password}
          >
            탈퇴하기
          </Button>
        </>
      }
    >
      <div className={styles.form}>
        <TextField
          id="withdraw-password"
          type="password"
          autoComplete="current-password"
          label="비밀번호 확인"
          value={password}
          onChange={(event) => {
            setPassword(event.target.value);
            reset();
          }}
          disabled={isPending}
          error={error?.message}
        />
      </div>
    </Dialog>
  );
}
