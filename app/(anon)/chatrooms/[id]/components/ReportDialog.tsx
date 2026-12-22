"use client";

import { useMutation } from "@tanstack/react-query";
import Button from "@/app/components/ui/Button";
import Dialog from "@/app/components/ui/Dialog";
import { useToastStore } from "@/app/stores/useToastStore";

const reportChat = async (chatId: number) => {
  const res = await fetch("/api/chat/reports", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ chatId }),
  });
  if (!res.ok) throw new Error("신고하지 못했습니다.");
};

export default function ReportDialog({
  chatId,
  onClose,
}: {
  chatId: number;
  onClose: () => void;
}) {
  const showToast = useToastStore((state) => state.show);
  const { mutate: report, isPending } = useMutation({
    mutationFn: () => reportChat(chatId),
    onSuccess: () => showToast("신고를 접수했어요"),
    onError: () =>
      showToast("신고하지 못했어요. 잠시 뒤 다시 시도해 주세요"),
    onSettled: onClose,
  });

  return (
    <Dialog
      friend={{ id: "trial", mood: "wow" }}
      title="이 글을 신고할까요?"
      description="운영자가 확인해요. 누가 신고했는지는 알리지 않아요."
      onClose={onClose}
      actions={
        <>
          <Button variant="line" onClick={onClose}>
            취소
          </Button>
          <Button onClick={() => report()} disabled={isPending}>
            신고하기
          </Button>
        </>
      }
    />
  );
}
