"use client";

import Link from "next/link";
import type { FormEvent } from "react";
import Friends from "@/app/components/friends/Friends";
import type { Placement } from "@/app/components/friends/geometry";
import Button from "@/app/components/ui/Button";
import Hero from "@/app/components/ui/Hero";
import Icon from "@/app/components/ui/Icon";
import Lines from "@/app/components/ui/Lines";
import Logo from "@/app/components/ui/Logo";
import TextField from "@/app/components/ui/TextField";
import { useDemoSignin } from "@/app/hooks/useDemoSignin";
import { useSignin } from "@/app/hooks/useSignin";
import { useUserStore } from "@/app/stores/useUserStore";
import styles from "./page.module.css";

const CROWD: Placement[] = [
  { id: "trial", x: 118, y: 6, scale: 1, mood: "sleep", shoulders: [250, 300] },
  {
    id: "yeouido",
    x: 282,
    y: 40,
    scale: 1,
    mood: "dot",
    shoulders: [300, 190],
  },
  {
    id: "myeongdong-euljiro",
    x: 88,
    y: 132,
    scale: 0.95,
    mood: "happy",
    shoulders: [330, 420],
  },
  {
    id: "gangnam-station",
    x: 300,
    y: 168,
    scale: 0.95,
    mood: "smile",
    shoulders: [420, 330],
    flipped: true,
  },
  { id: "cloud", x: 190, y: 212, scale: 0.86, mood: "wink", shoulders: [400, 420] },
];

export default function SigninPage() {
  const { mutate: signin, isPending, error } = useSignin();
  const demo = useDemoSignin();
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
      <div className={styles.logo}>
        <Logo />
      </div>
      <div className={styles.crowd}>
        <Friends width={390} height={350} friends={CROWD} />
      </div>
      <main className={styles.main}>
        <div className={styles.title}>
          <Hero title="지금 소식, 같이 나눠요">
            읽기만 할 때는 로그인하지 않아도 돼요.
          </Hero>
        </div>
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
              <span>
                <Lines>
                  아이디나 비밀번호가 맞지 않아요. 다시 확인해 주세요.
                </Lines>
              </span>
            </p>
          )}
          <Button type="submit" wide disabled={isPending}>
            {isPending ? "로그인하는 중" : "로그인"}
          </Button>
        </form>
        <div className={styles.demo}>
          <Button
            variant="line"
            wide
            disabled={isPending || demo.isPending}
            onClick={() => demo.mutate()}
          >
            {demo.isPending ? "들어가는 중" : "테스트 유저로 둘러보기"}
          </Button>
          <p>
            <Lines>
              가입하지 않아도 시연용 톡방에서 글을 써 볼 수 있어요.
            </Lines>
          </p>
          {demo.error && (
            <p role="alert" className={styles.error}>
              <Icon name="warn" size={18} />
              <span>
                <Lines>{demo.error.message}</Lines>
              </span>
            </p>
          )}
        </div>
        <p className={styles.links}>
          처음이세요?{" "}
          <Link href="/signup">회원가입</Link>
        </p>
        <p className={styles.links}>
          <Link href="/" className={styles.read}>
            로그인하지 않고 읽기
          </Link>
        </p>
      </main>
    </div>
  );
}
