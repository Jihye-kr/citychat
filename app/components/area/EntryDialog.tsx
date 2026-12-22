"use client";

import type { AreaEntryStatus } from "@/app/hooks/useAreaEntry";
import Button, { ButtonLink } from "../ui/Button";
import Dialog from "../ui/Dialog";
import { TRIAL_ROOM } from "@/config/areas";
import { getEntryProblem } from "./entryProblems";
import styles from "./EntryDialog.module.css";

const PERMISSION_STEPS = [
  "주소창 옆 설정 아이콘을 눌러요",
  "위치를 허용으로 바꿔요",
  "돌아와서 다시 확인해요",
];

interface EntryDialogProps {
  status: AreaEntryStatus;
  onClose: () => void;
  onRetry: () => void;
  onSignin: () => void;
}

/** 입장하다 막혔을 때 이유와 다음에 할 일을 알려준다. 막히지 않았으면 그리지 않는다. */
export default function EntryDialog({
  status,
  onClose,
  onRetry,
  onSignin,
}: EntryDialogProps) {
  const problem = getEntryProblem(status);
  if (!problem) return null;

  const { mood, title, description } = problem;
  const primary =
    status === "signin" ? (
      <Button onClick={onSignin}>로그인</Button>
    ) : status === "outside" ? (
      <ButtonLink href={`/chatrooms/${TRIAL_ROOM.roomId}`}>
        체험 방 가기
      </ButtonLink>
    ) : (
      <Button onClick={onRetry}>다시 시도</Button>
    );

  return (
    <Dialog
      key={status}
      friend={{ id: "cloud", mood }}
      title={title}
      description={description}
      onClose={onClose}
      actions={
        <>
          <Button variant="line" onClick={onClose}>
            {status === "signin" ? "나중에" : "읽기만 하기"}
          </Button>
          {primary}
        </>
      }
    >
      {status === "denied" && (
        <ol className={styles.steps}>
          {PERMISSION_STEPS.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      )}
    </Dialog>
  );
}
