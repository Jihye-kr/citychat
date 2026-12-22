"use client";

import {
  useEffect,
  useLayoutEffect,
  useRef,
  type PointerEvent,
  type ReactNode,
} from "react";
import Friends from "../friends/Friends";
import type { Placement } from "../friends/geometry";
import { prefersReducedMotion } from "../friends/Pudding";
import type { FriendId, Mood } from "../friends/shapes";
import styles from "./Sheet.module.css";

const PEEK = { width: 170, height: 88 };
/** 창 높이의 이만큼을 끌어내리거나, 이 속도(px/ms)보다 빠르게 내리면 닫는다. */
const CLOSE_RATIO = 0.3;
const CLOSE_SPEED = 0.6;

export interface SheetFriend {
  id: FriendId;
  mood: Mood;
}

interface SheetProps {
  /** 창 위로 고개를 내미는 친구 */
  friend?: SheetFriend;
  /** 끌어내릴 수 있는 위쪽 */
  head: ReactNode;
  children?: ReactNode;
  onClose: () => void;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  "aria-describedby"?: string;
}

/** 아래에서 올라오는 창. 화면에 그려지는 동안 열려 있고, 사라질 때 아래로 내려간다. */
export default function Sheet({
  friend,
  head,
  children,
  onClose,
  ...aria
}: SheetProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const drag = useRef<{ y: number; time: number; moved: number } | null>(null);

  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  useLayoutEffect(() => {
    const dialog = ref.current;
    return () => {
      if (dialog) leaveGhost(dialog);
    };
  }, []);

  const move = (distance: number) => {
    const dialog = ref.current;
    if (!dialog) return;
    dialog.style.translate = `0 ${distance}px`;
    dialog.style.setProperty(
      "--shown",
      String(1 - (Math.max(0, distance) / dialog.offsetHeight) * 0.8)
    );
  };

  const handlePointerDown = (event: PointerEvent) => {
    if (event.target instanceof Element && event.target.closest("button, a")) {
      return;
    }
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { y: event.clientY, time: event.timeStamp, moved: 0 };
    ref.current?.toggleAttribute("data-dragging", true);
  };

  const handlePointerMove = (event: PointerEvent) => {
    if (!drag.current) return;
    const distance = event.clientY - drag.current.y;
    // 위로는 조금만 늘어난다.
    drag.current.moved =
      distance < 0 ? -16 * Math.tanh(-distance / 60) : distance;
    move(drag.current.moved);
  };

  const handlePointerEnd = (event: PointerEvent) => {
    if (!drag.current || !ref.current) return;
    const { moved, time } = drag.current;
    const speed = moved / (event.timeStamp - time);
    drag.current = null;
    ref.current.toggleAttribute("data-dragging", false);
    if (
      moved > ref.current.offsetHeight * CLOSE_RATIO ||
      (moved > 24 && speed > CLOSE_SPEED)
    ) {
      return onClose();
    }
    move(0);
  };

  return (
    <dialog
      ref={ref}
      className={styles.sheet}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        // 창 안쪽은 모두 .panel이 덮으므로, dialog가 눌렸다면 바깥을 누른 것이다.
        if (event.target === ref.current) onClose();
      }}
      {...aria}
    >
      {friend && <Peek key={friend.id} {...friend} />}
      <div className={styles.panel}>
        <div
          className={styles.head}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerEnd}
          onPointerCancel={handlePointerEnd}
        >
          <div className={styles.grip} />
          {head}
        </div>
        {children}
      </div>
    </dialog>
  );
}

const PEEKS = new Map<string, Placement[]>();

/** 같은 친구면 같은 배열을 돌려줘 움직이던 모습이 끊기지 않게 한다. */
function getPeek({ id, mood }: SheetFriend): Placement[] {
  const key = `${id}/${mood}`;
  const saved = PEEKS.get(key);
  if (saved) return saved;

  const friends: Placement[] = [
    {
      id,
      mood,
      x: PEEK.width / 2,
      y: 8,
      scale: 0.66,
      faceScale: 1.2,
      shoulders: [230, 230],
    },
  ];
  PEEKS.set(key, friends);
  return friends;
}

function Peek(friend: SheetFriend) {
  return (
    <div className={styles.peek}>
      <Friends {...PEEK} friends={getPeek(friend)} />
    </div>
  );
}

/** 창이 사라진 자리에 똑같은 그림을 남겨 아래로 내려보낸다. 어디에서 닫든 같은 모습으로 닫힌다. */
function leaveGhost(dialog: HTMLDialogElement) {
  if (prefersReducedMotion()) return;

  const ghost = document.createElement("div");
  ghost.className = styles.ghost;
  ghost.setAttribute("aria-hidden", "true");
  ghost.inert = true;
  ghost.style.cssText = dialog.style.cssText;
  for (const child of dialog.children) ghost.append(child.cloneNode(true));

  queueMicrotask(() => {
    if (dialog.isConnected) return;
    // 원래 창과 id가 겹치지 않게 한다.
    ghost.querySelectorAll("[id]").forEach((element) => {
      element.removeAttribute("id");
    });
    ghost.addEventListener("animationend", (event) => {
      if (event.target === ghost) ghost.remove();
    });
    document.body.append(ghost);
  });
}
