"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { getAreaByRoomId } from "@/config/areas";
import styles from "./chatButton.module.css";

interface ChatButtonProps {
  roomId: number;
}

const ChatButton: React.FC<ChatButtonProps> = ({ roomId }) => {
  const router = useRouter();

  const handleClick = () => {
    router.push(`/chatrooms/${roomId}`);
  };

  return (
    <div className={styles.buttonWrap}>
      <button className={styles.chatButton} onClick={handleClick}>
        {getAreaByRoomId(roomId) ? "채팅방 가기" : "지난 대화 보기"}
      </button>
    </div>
  );
};

export default ChatButton;

