"use client";

import { useState } from "react";
import Button from "@/app/components/ui/Button";
import Dialog from "@/app/components/ui/Dialog";
import Lines from "@/app/components/ui/Lines";
import TextField from "@/app/components/ui/TextField";
import { useUpdateUser } from "@/app/hooks/useUpdateUser";
import { useToastStore } from "@/app/stores/useToastStore";
import { validators } from "@/config/validation";
import styles from "./modal.module.css";

export default function PasswordChangeModal({
  onClose,
}: {
  onClose: () => void;
}) {
  const { mutate: updateUser, isPending } = useUpdateUser();
  const showToast = useToastStore((state) => state.show);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [submitError, setSubmitError] = useState("");

  const newPasswordError = newPassword && validators.password(newPassword);
  const confirmError =
    confirmPassword && validators.confirmPassword(confirmPassword, newPassword);

  const handleSubmit = () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      return setSubmitError("세 칸을 모두 적어 주세요.");
    }
    if (newPasswordError || confirmError) return;

    updateUser(
      { currentPassword, newPassword },
      {
        onSuccess: () => {
          showToast("비밀번호를 바꿨어요");
          onClose();
        },
        onError: (error) => setSubmitError(error.message),
      }
    );
  };

  return (
    <Dialog
      friend={{ id: "cloud", mood: "dot" }}
      title="비밀번호 바꾸기"
      onClose={onClose}
      actions={
        <>
          <Button variant="line" onClick={onClose} disabled={isPending}>
            취소
          </Button>
          <Button onClick={handleSubmit} disabled={isPending}>
            바꾸기
          </Button>
        </>
      }
    >
      <div className={styles.form}>
        <TextField
          id="current-password"
          type="password"
          autoComplete="current-password"
          label="지금 비밀번호"
          value={currentPassword}
          onChange={(event) => setCurrentPassword(event.target.value)}
        />
        <TextField
          id="new-password"
          type="password"
          autoComplete="new-password"
          label="새 비밀번호"
          value={newPassword}
          onChange={(event) => setNewPassword(event.target.value)}
          error={newPasswordError}
          hint="8자 이상, 영문·숫자·특수문자 중 2가지 이상"
        />
        <TextField
          id="confirm-password"
          type="password"
          autoComplete="new-password"
          label="새 비밀번호 확인"
          value={confirmPassword}
          onChange={(event) => setConfirmPassword(event.target.value)}
          error={confirmError}
        />
        {submitError && (
          <p role="alert" className={styles.error}>
            <Lines>{submitError}</Lines>
          </p>
        )}
      </div>
    </Dialog>
  );
}
