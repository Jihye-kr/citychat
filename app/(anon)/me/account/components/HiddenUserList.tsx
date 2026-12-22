"use client";

import Avatar, { getAvatarLook } from "@/app/components/friends/Avatar";
import Button from "@/app/components/ui/Button";
import Spinner from "@/app/components/ui/Spinner";
import { useHiddenUsers, useSetUserHidden } from "@/app/hooks/useHiddenUsers";
import styles from "./HiddenUserList.module.css";

export default function HiddenUserList() {
  const { data: hiddenUsers, isLoading, isError, refetch } = useHiddenUsers();
  const { mutate: setUserHidden, isPending } = useSetUserHidden();

  return (
    <section className={styles.section}>
      <h2>숨긴 사람</h2>
      <p className={styles.description}>
        이 사람들의 글은 나에게만 보이지 않아요.
      </p>
      {isLoading ? (
        <Spinner label="숨긴 사람을 불러오고 있어요" />
      ) : isError ? (
        <div className={styles.row}>
          숨긴 사람을 불러오지 못했어요
          <Button variant="line" onClick={() => refetch()}>
            다시 시도
          </Button>
        </div>
      ) : hiddenUsers?.length ? (
        <ul>
          {hiddenUsers.map(({ id, nickname }) => (
            <li key={id} className={styles.row}>
              <Avatar look={getAvatarLook(id)} />
              <span className={styles.name}>
                {nickname ?? "탈퇴한 사용자"}
              </span>
              <Button
                variant="line"
                disabled={isPending}
                onClick={() => setUserHidden({ userId: id, isHidden: false })}
              >
                다시 보기
              </Button>
            </li>
          ))}
        </ul>
      ) : (
        <p className={styles.empty}>숨긴 사람이 없어요</p>
      )}
    </section>
  );
}
