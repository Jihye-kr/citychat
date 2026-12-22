import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useToastStore } from "@/app/stores/useToastStore";
import type { ReportedChat } from "@/backend/domain/entities/ReportedChat";
import { queryKeys } from "@/config/queryKeys";
import type { ReportStatus } from "@/config/reports";

const URL = "/api/admin/reports";

/** 운영자가 아니면 null */
const getReportedChats = async (
  isHandled: boolean
): Promise<ReportedChat[] | null> => {
  const res = await fetch(`${URL}?handled=${isHandled}`);
  if (res.status === 403) return null;
  if (!res.ok) throw new Error("신고를 불러오지 못했습니다.");
  return res.json();
};

export const useReportedChats = (isHandled: boolean) =>
  useQuery({
    queryKey: queryKeys.reportedChats(isHandled),
    queryFn: () => getReportedChats(isHandled),
  });

const setReportStatus = async (body: {
  chatId: number;
  status: ReportStatus;
}) => {
  const res = await fetch(URL, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error("신고를 처리하지 못했습니다.");
};

export const useSetReportStatus = () => {
  const queryClient = useQueryClient();
  const showToast = useToastStore((state) => state.show);

  return useMutation({
    mutationFn: setReportStatus,
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["reported-chats"] }),
    onError: () =>
      showToast("처리하지 못했어요. 잠시 뒤 다시 시도해 주세요"),
  });
};
