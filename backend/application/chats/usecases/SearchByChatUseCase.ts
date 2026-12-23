import { ChatRepository } from "@/backend/domain/repositories/ChatRepository";
import { TagRepository } from "@/backend/domain/repositories/TagRepository";
import { SearchByChatRequestDto } from "../dtos/SearchByChatRequestDto";
import { Chat } from "@/backend/domain/entities/Chat";
import { isDemoRoomId } from "@/config/demo";

export class SearchByChatUseCase {
  constructor(
    private readonly chatRepo: ChatRepository,
    private readonly tagRepo: TagRepository
  ) {}

  async execute({ chat, chatRoomId }: SearchByChatRequestDto): Promise<Chat[]> {
    const chats = await this.search(chat.trim(), chatRoomId);
    // 시연용 대화에는 아직 보여주지 않은 글이 있다.
    return isDemoRoomId(chatRoomId)
      ? chats.filter(({ sentAt }) => Date.parse(sentAt) <= Date.now())
      : chats;
  }

  private async search(trimmed: string, chatRoomId: number): Promise<Chat[]> {

    // 태그 검색 (#태그)
    if (trimmed.startsWith("#") && trimmed.length > 1) {
      const tag = trimmed.slice(1); // # 제거
      return await this.tagRepo.searchByTagName(tag, chatRoomId);
    }

    // 키워드 검색 (일반 텍스트)
    return await this.chatRepo.searchByContent(trimmed, chatRoomId);
  }
}

