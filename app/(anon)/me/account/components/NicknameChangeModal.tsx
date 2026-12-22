"use client";

import { useState } from "react";
import Button from "@/app/components/ui/Button";
import Dialog from "@/app/components/ui/Dialog";
import TextField from "@/app/components/ui/TextField";
import { useUpdateUser } from "@/app/hooks/useUpdateUser";
import { useToastStore } from "@/app/stores/useToastStore";
import { validators } from "@/config/validation";
import styles from "./modal.module.css";

interface NicknameChangeModalProps {
  currentNickname: string;
  onClose: () => void;
}

export default function NicknameChangeModal({
  currentNickname,
  onClose,
}: NicknameChangeModalProps) {
  const { mutate: updateUser, isPending } = useUpdateUser();
  const showToast = useToastStore((state) => state.show);
  const [nickname, setNickname] = useState(currentNickname);
  const [isAvailable, setIsAvailable] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (value: string) => {
    setNickname(value);
    setIsAvailable(false);
    setError(value ? validators.nickname(value) : "");
  };

  const checkDuplicate = async () => {
    const invalid = validators.nickname(nickname);
    if (invalid) return setError(invalid);

    try {
      const params = new URLSearchParams({ field: "nickname", value: nickname });
      const res = await fetch(`/api/user/duplicate?${params}`);
      if (!res.ok) throw new Error();
      const { isDuplicate } = await res.json();
      setIsAvailable(!isDuplicate);
      setError(isDuplicate ? "이미 쓰고 있어요. 다른 닉네임으로 적어 주세요." : "");
    } catch {
      setError("중복 확인을 하지 못했어요. 잠시 뒤 다시 시도해 주세요.");
    }
  };

  const handleSubmit = () => {
    if (nickname === currentNickname) return onClose();
    if (!isAvailable) return setError(error || "중복 확인을 먼저 해 주세요.");

    updateUser(
      { nickname },
      {
        onSuccess: () => {
          showToast("닉네임을 바꿨어요");
          onClose();
        },
        onError: (error) => setError(error.message),
      }
    );
  };

  return (
    <Dialog
      friend={{ id: "cloud", mood: "happy" }}
      title="닉네임 바꾸기"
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
          id="new-nickname"
          label="새 닉네임"
          value={nickname}
          onChange={(event) => handleChange(event.target.value)}
          disabled={isPending}
          error={error}
          hint={
            isAvailable
              ? "쓸 수 있는 닉네임이에요."
              : "2~20자의 한글, 영문, 숫자, 밑줄로 쓸 수 있어요."
          }
          action={
            <Button
              variant="line"
              onClick={checkDuplicate}
              disabled={isPending || nickname === currentNickname}
            >
              중복 확인
            </Button>
          }
        />
      </div>
    </Dialog>
  );
}
