import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useCurrentUser } from "@/app/components/session/SessionProvider";
import { useToastStore } from "@/app/stores/useToastStore";
import type { HiddenUser } from "@/backend/domain/entities/HiddenUser";
import { queryKeys } from "@/config/queryKeys";

const URL = "/api/user/hidden-users";

const getHiddenUsers = async (): Promise<HiddenUser[]> => {
  const res = await fetch(URL);
  if (!res.ok) throw new Error("숨긴 사람을 불러오지 못했습니다.");
  return res.json();
};

export const useHiddenUsers = () => {
  const userId = useCurrentUser()?.id;
  return useQuery({
    queryKey: queryKeys.hiddenUsers(userId),
    queryFn: getHiddenUsers,
    enabled: userId !== undefined,
  });
};

interface SetUserHidden {
  userId: number;
  isHidden: boolean;
}

const requestHide = (userId: number) =>
  fetch(URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ userId }),
  });

const requestShow = (userId: number) =>
  fetch(`${URL}?userId=${userId}`, { method: "DELETE" });

const setUserHidden = async ({ userId, isHidden }: SetUserHidden) => {
  const res = await (isHidden ? requestHide(userId) : requestShow(userId));
  if (!res.ok) throw new Error("숨긴 사람을 바꾸지 못했습니다.");
};

/** 숨기거나 다시 보이게 하고 결과를 알린다. 숨긴 뒤에는 바로 되돌릴 수 있다. */
export const useSetUserHidden = () => {
  const queryClient = useQueryClient();
  const showToast = useToastStore((state) => state.show);
  const refresh = () =>
    queryClient.invalidateQueries({ queryKey: ["hidden-users"] });

  return useMutation({
    mutationFn: setUserHidden,
    onSuccess: async (_, { userId, isHidden }) => {
      if (isHidden) {
        // 숨기면 이 화면의 글이 사라지므로, 되돌리기는 화면과 상관없이 직접 요청한다.
        showToast("글을 숨겼어요", {
          label: "되돌리기",
          run: () =>
            setUserHidden({ userId, isHidden: false }).then(refresh, showError),
        });
      }
      await refresh();
    },
    onError: showError,
  });

  function showError() {
    showToast("바꾸지 못했어요. 잠시 뒤 다시 시도해 주세요");
  }
};
