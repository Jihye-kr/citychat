"use client";

import Button from "@/app/components/ui/Button";
import Dialog from "@/app/components/ui/Dialog";
import { useSetUserHidden } from "@/app/hooks/useHiddenUsers";

export default function HideUserDialog({
  userId,
  onClose,
}: {
  userId: number;
  onClose: () => void;
}) {
  const { mutate: setUserHidden, isPending } = useSetUserHidden();

  return (
    <Dialog
      friend={{ id: "trial", mood: "side" }}
      title="이 사람 글을 숨길까요?"
      description="나에게만 보이지 않아요. 상대방은 알 수 없어요."
      onClose={onClose}
      actions={
        <>
          <Button variant="line" onClick={onClose}>
            취소
          </Button>
          <Button
            onClick={() => setUserHidden({ userId, isHidden: true })}
            disabled={isPending}
          >
            숨기기
          </Button>
        </>
      }
    />
  );
}
