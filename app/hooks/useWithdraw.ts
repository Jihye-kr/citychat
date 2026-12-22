import { useMutation, useQueryClient } from "@tanstack/react-query";
import { usePageRouter } from "@/app/components/motion/usePageRouter";
import { useToastStore } from "@/app/stores/useToastStore";
import { useUserStore } from "@/app/stores/useUserStore";

const withdraw = async (password: string): Promise<void> => {
  const response = await fetch("/api/users/me", {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ password }),
  });

  if (!response.ok) {
    const { message } = await response.json();
    throw new Error(message);
  }
};

/** 회원을 탈퇴하고, 이 브라우저에 남은 회원 정보를 지운 뒤 홈으로 간다. */
export const useWithdraw = () => {
  const router = usePageRouter();
  const queryClient = useQueryClient();
  const clearUser = useUserStore((state) => state.clearUser);
  const setLoggingOut = useUserStore((state) => state.setLoggingOut);
  const showToast = useToastStore((state) => state.show);

  return useMutation({
    mutationFn: withdraw,
    onSuccess: () => {
      // AuthGuard가 로그인 화면으로 보내지 않게 한다.
      setLoggingOut(true);
      clearUser();
      queryClient.clear();
      showToast("탈퇴했어요");
      router.replace("/");
    },
  });
};
