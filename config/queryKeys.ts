/** 서버에서 미리 가져온 데이터를 화면의 훅이 그대로 찾아 쓰도록 이름을 함께 쓴다. */
export const queryKeys = {
  roomAccess: (userId: number | undefined, roomId: number) => [
    "room-access",
    userId,
    roomId,
  ],
  hiddenUsers: (userId: number | undefined) => ["hidden-users", userId],
  myChats: (limit: number, chatRoomId?: number) => [
    "current-user-chats",
    { limit, chatRoomId },
  ],
  reportedChats: (isHandled: boolean) => ["reported-chats", isHandled],
  topTags: (roomId: number) => ["top-tags", roomId],
};

/** "내가 쓴 글"에서 한 번에 가져오는 글의 수 */
export const MY_CHATS_LIMIT = 10;
