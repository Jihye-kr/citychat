import { SigninRequestDto } from "@/backend/application/auth/dtos/SigninRequestDto";
import { SigninResponseDto } from "@/backend/application/auth/dtos/SigninResponseDto";
import { useMutation } from "@tanstack/react-query";
import { usePageRouter } from "@/app/components/motion/usePageRouter";
import { getReturnPath } from "@/utils/auth/returnPath";

const signin = async (data: SigninRequestDto): Promise<SigninResponseDto> => {
  const response = await fetch("/api/auth/signin", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.message || errorData.error || "로그인에 실패했습니다.");
  }

  return response.json();
};

export const useSignin = () => {
  const router = usePageRouter();

  return useMutation({
    mutationFn: (params: SigninRequestDto) => {
      return signin(params);
    },
    onSuccess: (data) => {
      // 로그인 성공 시
      if (data.user) {
        console.log("hook에서 정보", data.user);
      }
      router.push(getReturnPath(window.location.search));
    },
    onError: (error) => {
      // 로그인 실패 시 처리
      console.error("Sign in failed:", error);
    },
  });
};
