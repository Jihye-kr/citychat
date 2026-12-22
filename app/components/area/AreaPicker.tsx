"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useAreaEntry } from "@/app/hooks/useAreaEntry";
import { useGoToSignin } from "@/app/hooks/useGoToSignin";
import { useToastStore } from "@/app/stores/useToastStore";
import { useUserStore } from "@/app/stores/useUserStore";
import { AREAS, getAreaByRoomId } from "@/config/areas";
import { needsLocationPrompt } from "@/utils/area/needsLocationPrompt";
import Button from "../ui/Button";
import Dialog from "../ui/Dialog";
import Icon from "../ui/Icon";
import AreaList from "./AreaList";
import EntryDialog from "./EntryDialog";
import EntryTicket from "./EntryTicket";
import { getEntryProblem } from "./entryProblems";
import styles from "./AreaPicker.module.css";

export default function AreaPicker() {
  const router = useRouter();
  const user = useUserStore((state) => state.user);
  const showToast = useToastStore((state) => state.show);
  const goToSignin = useGoToSignin();
  const { status, choices, start, enter, cancel } = useAreaEntry(
    (roomId) => {
      showToast("ticket", `${getAreaByRoomId(roomId)?.name} 입장권을 받았어요`);
      router.push(`/chatrooms/${roomId}`);
    },
    { confirm: true }
  );
  const [dialog, setDialog] = useState<"ask" | "signin" | "problem" | null>(
    null
  );

  const locate = () => {
    setDialog("problem");
    start();
  };

  const handleStart = async () => {
    if (!user) return setDialog("signin");
    if (await needsLocationPrompt()) return setDialog("ask");
    locate();
  };

  const problem = getEntryProblem(status);
  const isChoosing = status === "choose" || status === "entering";

  return (
    <div className={styles.picker}>
      {isChoosing ? (
        <EntryTicket
          areas={choices}
          isEntering={status === "entering"}
          onEnter={enter}
        />
      ) : status === "locating" ? (
        <section className={styles.intro} role="status">
          <div>
            <h1 className={styles.title}>위치를 확인하고 있어요</h1>
            <p className={styles.lead}>
              브라우저가 물으면 허용을 눌러 주세요.
            </p>
          </div>
          <div className={styles.progress} />
          <div>
            <Button variant="line" onClick={cancel}>
              그만두기
            </Button>
          </div>
        </section>
      ) : problem ? (
        <section className={styles.notice}>
          <Icon name={problem.icon} />
          <div>
            <h1>{problem.title}</h1>
            <p>{problem.description}</p>
            <Button variant="line" icon="retry" onClick={handleStart}>
              위치 다시 확인
            </Button>
          </div>
        </section>
      ) : (
        <section className={`${styles.intro} ${styles.start}`}>
          <div>
            <h1 className={styles.title}>지금 어디예요?</h1>
            <p className={styles.lead}>
              근처에 있는 사람끼리 먹거리와 줄 소식을 나눠요.
            </p>
          </div>
          <div className={styles.startAction}>
            <Button icon="locate" onClick={handleStart}>
              내 위치로 들어가기
            </Button>
            <p>위치는 이 기기 안에서만 확인해요.</p>
          </div>
        </section>
      )}

      <AreaList
        title={isChoosing ? "다른 동네 둘러보기" : "로그인 없이 읽을 수 있어요"}
        areas={
          isChoosing ? AREAS.filter((area) => !choices.includes(area)) : AREAS
        }
        compact={isChoosing}
      />

      {dialog === "ask" && (
        <Dialog
          icon="locate"
          title="위치를 한 번 확인할게요"
          description="이어서 뜨는 창에서 허용을 눌러 주세요. 좌표는 이 기기 밖으로 보내지 않아요."
          onClose={() => setDialog(null)}
          actions={
            <>
              <Button variant="line" onClick={() => setDialog(null)}>
                나중에
              </Button>
              <Button onClick={locate}>계속하기</Button>
            </>
          }
        />
      )}
      {(dialog === "signin" || dialog === "problem") && (
        <EntryDialog
          status={dialog === "signin" ? "signin" : status}
          onClose={() => setDialog(null)}
          onRetry={locate}
          onSignin={goToSignin}
        />
      )}
    </div>
  );
}
