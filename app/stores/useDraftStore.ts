import { create } from "zustand";

interface DraftStore {
  /** 방 번호마다 쓰던 글 */
  drafts: Record<string, string>;
  setDraft: (roomId: string, text: string) => void;
  /** 보내지 못한 글을 되돌린다. 그사이 새로 쓴 글이 있으면 그 앞에 붙인다. */
  restoreDraft: (roomId: string, text: string) => void;
}

// 입장권이 끝나 입력창이 사라져도 쓰던 글이 남도록 컴포넌트 밖에 둔다.
export const useDraftStore = create<DraftStore>((set) => ({
  drafts: {},
  setDraft: (roomId, text) =>
    set(({ drafts }) => ({ drafts: { ...drafts, [roomId]: text } })),
  restoreDraft: (roomId, text) =>
    set(({ drafts }) => ({
      drafts: {
        ...drafts,
        [roomId]: drafts[roomId] ? `${text}\n${drafts[roomId]}` : text,
      },
    })),
}));
