// ✅ 채팅 메시지 데이터 구조
export interface Message {
  id?: number; // 메시지 ID (DB에서 자동 생성됨)
  content: string; // 메시지 본문
  tags?: string[]; // 해시태그 목록
  sender: string; // 작성자 이름
  senderId?: number; //작성자 id
  senderNickname?: string; // 작성자 닉네임
  sentAt?: string; // 메시지 전송 시간 (ISO 8601 형식)
  replyToId?: number | null; // 답글 대상 메시지 ID (없으면 null)
  parentChatId?: number | null;
  deletedFlag?: boolean; // 운영자가 가린 글 (content는 비어 있음)
}

/** 욕설이 있어 서버가 저장하지 않고 돌려준 글 */
export interface RejectedMessage {
  content: string;
  replyToId: number | null;
}

export interface pMessage {
  id?: number; // 메시지 ID (DB에서 자동 생성됨)
  content: string; // 메시지 본문
  tags?: string[]; // 해시태그 목록
  sender: string; // 작성자 이름
  senderId?: number; //작성자 id
  senderNickname?: string; // 작성자 닉네임
  sent_at?: string; // 메시지 전송 시간 (ISO 8601 형식)
  replyToId?: number | null; // 답글 대상 메시지 ID (없으면 null)
  parentChatId?: number | null;
}

// ✅ 채팅 입력창 Props
export interface ChatInputProps {
  roomId: string; // 쓰던 글을 방마다 따로 남기기 위한 번호
  onSend: (content: string, tags: string[], replyTo?: Message | null) => void; // 메시지 전송
  replyTo: Message | null; // 답글 대상 메시지
  onCancelReply: () => void; // 답글 취소 콜백
  autoFocus?: boolean; // 바로 쓸 수 있게 커서를 둘지
}

// ✅ 채팅 로그 목록 Props
export interface ChatLogProps {
  messages: Message[]; // 렌더링할 메시지 리스트
  onReply: (msg: Message) => void; // 메시지 메뉴에서 답글 시작
  canReply: boolean; // 글을 쓸 수 있는 상태인지
  currentUserId: number | null; //유저 id
  searchKeyword: string; // 말풍선 안에서 표시할 검색어
  searchResultIds: number[]; // 검색된 메시지 id 목록
  currentIndex: number; // 지금 보고 있는 검색 결과 순서
}

