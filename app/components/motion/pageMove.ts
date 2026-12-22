/** 아래쪽 메뉴에서 바로 가는 화면. 메뉴에 놓인 순서대로 적는다. */
const TAB_PATHS = ["/", "/me/chats", "/me"];

export type PageMove = "forward" | "back" | "tab-next" | "tab-previous";

/** 어느 화면에서 어느 화면으로 가는지에 따라 움직이는 방향을 정한다. */
export function getPageMove(from: string, to: string): PageMove {
  const fromTab = TAB_PATHS.indexOf(from);
  const toTab = TAB_PATHS.indexOf(to);

  if (toTab === -1) return "forward";
  if (fromTab === -1) return "back";
  return toTab > fromTab ? "tab-next" : "tab-previous";
}

/** 새 화면이 늦게 와도 이 시간이 지나면 더 기다리지 않는다(ms). */
const MAX_WAIT = 1200;
let finishWaiting: (() => void) | null = null;

/** 새 화면이 그려졌다고 알린다. PageMotion이 부른다. */
export function notifyPageChanged() {
  finishWaiting?.();
}

/**
 * navigate로 화면을 바꾸면서 지금 화면과 새 화면을 함께 움직인다.
 * View Transitions를 지원하지 않는 브라우저에서는 바로 바뀐다.
 */
export function movePage(move: PageMove, navigate: () => void) {
  if (!document.startViewTransition || finishWaiting) return navigate();

  const root = document.documentElement;
  root.dataset.move = move;
  const transition = document.startViewTransition(
    () =>
      new Promise<void>((resolve) => {
        const timer = setTimeout(() => finishWaiting?.(), MAX_WAIT);
        finishWaiting = () => {
          clearTimeout(timer);
          finishWaiting = null;
          resolve();
        };
        navigate();
      })
  );
  // 건너뛴 전환은 오류로 끝나지만 화면은 이미 바뀌어 있다.
  transition.ready.catch(() => {});
  transition.finished.finally(() => {
    if (!finishWaiting) delete root.dataset.move;
  });
}
