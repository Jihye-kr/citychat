"use client";

import Link from "next/link";
import type { FormEvent } from "react";
import AreaArt from "@/app/components/ui/AreaArt";
import Button from "@/app/components/ui/Button";
import Icon from "@/app/components/ui/Icon";
import Logo from "@/app/components/ui/Logo";
import TextField from "@/app/components/ui/TextField";
import { useSignin } from "@/app/hooks/useSignin";
import { useUserStore } from "@/app/stores/useUserStore";
import { AREAS } from "@/config/areas";
import styles from "./page.module.css";

export default function SigninPage() {
  const { mutate: signin, isPending, error } = useSignin();
  const setUser = useUserStore((state) => state.setUser);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);

    signin(
      {
        userId: String(form.get("userid")).trim(),
        password: String(form.get("password")).trim(),
      },
      {
        onSuccess: (data) => {
          if (data.user) setUser(data.user);
        },
      }
    );
  };

  return (
    <div className={styles.page}>
      <div className={styles.arts}>
        {AREAS.map((area) => (
          <div key={area.id}>
            <AreaArt areaId={area.id} />
          </div>
        ))}
      </div>
      <main className={styles.main}>
        <div className={styles.logo}>
          <Logo />
        </div>
        <h1 className={styles.title}>들어가서 물어보세요</h1>
        <form className={styles.form} onSubmit={handleSubmit}>
          <TextField
            id="userid"
            name="userid"
            label="아이디"
            autoComplete="username"
            autoCapitalize="none"
            disabled={isPending}
            required
          />
          <TextField
            id="password"
            name="password"
            type="password"
            label="비밀번호"
            autoComplete="current-password"
            disabled={isPending}
            required
          />
          {error && (
            <p role="alert" className={styles.error}>
              <Icon name="warn" size={18} />
              아이디와 비밀번호를 확인해 주세요.
            </p>
          )}
          <Button type="submit" wide disabled={isPending}>
            {isPending ? "로그인하는 중" : "로그인"}
          </Button>
        </form>
        <p className={styles.links}>
          처음이세요? <Link href="/signup">회원가입</Link>
        </p>
        <p className={styles.links}>
          <Link href="/">로그인하지 않고 읽기</Link>
        </p>
      </main>
    </div>
  );
}
