"use client";

import { useState } from "react";
import Button from "@/app/components/ui/Button";
import TextField from "@/app/components/ui/TextField";

interface DuplicateFieldProps {
  id: string;
  label: string;
  field: "userId" | "nickname" | "email";
  type?: "text" | "email";
  autoComplete?: string;
  value: string;
  onChange: (value: string) => void;
  /** 형식이 잘못됐을 때의 안내 */
  error: string;
  isAvailable: boolean;
  onAvailableChange: (isAvailable: boolean) => void;
}

/** 이미 쓰는 값인지 확인할 수 있는 입력칸 */
export default function DuplicateField({
  id,
  label,
  field,
  type = "text",
  autoComplete,
  value,
  onChange,
  error,
  isAvailable,
  onAvailableChange,
}: DuplicateFieldProps) {
  const [isChecking, setIsChecking] = useState(false);
  const [checkError, setCheckError] = useState("");

  const checkDuplicate = async () => {
    setIsChecking(true);
    try {
      const params = new URLSearchParams({ field, value });
      const res = await fetch(`/api/user/duplicate?${params}`);
      if (!res.ok) throw new Error();
      const { isDuplicate } = await res.json();
      onAvailableChange(!isDuplicate);
      setCheckError(isDuplicate ? `이미 쓰고 있어요. 다른 ${label}로 적어 주세요.` : "");
    } catch {
      setCheckError("중복 확인을 하지 못했어요. 잠시 뒤 다시 시도해 주세요.");
    } finally {
      setIsChecking(false);
    }
  };

  return (
    <TextField
      id={id}
      name={id}
      type={type}
      label={label}
      autoComplete={autoComplete}
      autoCapitalize="none"
      value={value}
      onChange={(event) => {
        setCheckError("");
        onChange(event.target.value);
      }}
      disabled={isChecking}
      error={error || checkError}
      hint={isAvailable ? "쓸 수 있어요." : undefined}
      required
      action={
        <Button
          variant="line"
          onClick={checkDuplicate}
          disabled={isChecking || !value || Boolean(error) || isAvailable}
        >
          중복 확인
        </Button>
      }
    />
  );
}
