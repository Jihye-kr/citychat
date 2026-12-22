/** 대화의 바탕이 되는 사실. source는 확인용이며 대화에 나오지 않는다. */
export interface DemoFact {
  text: string;
  source: string;
}

/** AI가 쓴 글. 아직 확인하지 않았다. */
export interface DraftChat {
  nickname: string;
  content: string;
  /** 답글을 단 글의 자리(0부터). 답글이 아니면 null */
  replyTo: number | null;
}

/** 저장할 글. add_demo_chats 함수가 받는 모양이다. */
export interface DemoChat {
  /** users.user_id */
  author: string;
  content: string;
  sent_at: string;
  reply_to: number | null;
  tags: string[];
}
