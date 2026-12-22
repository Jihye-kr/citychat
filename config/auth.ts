export const AUTH_CONFIG = {
  // 인증이 필요하지 않은 공개 API 경로들
  // publicApiPaths: [
  //   "/api/auth/signin",
  //   "/api/users", // 회원가입
  //   "/api/user/duplicate", // 중복 체크
  //   "/api/weather", // 날씨 정보
  //   "/api/chat/translate", // 번역
  // ],

  // 토큰 확인이 필요한 경로들
  authRequiredPaths: [
    "/api/user/chats",
    "/api/users/me", // 사용자 정보 수정
    "/api/areas", // 구역 입장과 쓰기 권한
    "/api/chat/translate", // 번역 (유료 API)
    "/api/chat/reports", // 신고
    "/api/user/hidden-users", // 숨긴 사람
    "/api/admin", // 운영자 화면
    // 아래는 로그인하지 않아도 읽을 수 있지만, 테스트 유저면 시연용 방을 보여준다.
    "/api/chat/logs",
    "/api/chat/search",
    "/api/chat/top-tags",
    // 서버에서 로그인 상태를 확인하고 그리는 화면
    "/me",
    "/admin",
    "/chatrooms",
    //"/api/auth/signout",
  ],

  // 로그인이 필요한 보호된 페이지 경로들 (채팅방은 로그인 없이 읽을 수 있음)
  protectedPaths: [
    "/me",
    "/admin",
  ],

  // 로그인한 사용자가 접근하면 안 되는 페이지들 (로그인/회원가입)
  authPaths: [
    "/signin",
    "/signup",
  ],

} as const;
