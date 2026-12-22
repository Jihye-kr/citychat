"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import SubPage from "@/app/components/layout/SubPage";
import Button from "@/app/components/ui/Button";
import Lines from "@/app/components/ui/Lines";
import TextField from "@/app/components/ui/TextField";
import { useSignup } from "@/app/hooks/useSignup";
import { LEGAL_VERSIONS } from "@/config/legal";
import { validateField } from "@/config/validation";
import DuplicateField from "./components/DuplicateField";
import styles from "./page.module.css";

const EMPTY_FORM = {
  nickname: "",
  userId: "",
  email: "",
  password: "",
  confirmPassword: "",
};
type FieldName = keyof typeof EMPTY_FORM;

const DUPLICATE_FIELDS = [
  { field: "nickname", label: "닉네임" },
  { field: "userId", label: "아이디", autoComplete: "username" },
  { field: "email", label: "이메일", type: "email", autoComplete: "email" },
] as const;

const CONSENTS = [
  { id: "age", label: "만 14세 이상이에요" },
  { id: "terms", label: "이용약관에 동의해요", href: "/terms" },
  {
    id: "privacy",
    label: "개인정보 수집과 이용에 동의해요",
    href: "/terms#privacy",
  },
];

export default function SignupPage() {
  const { mutate: signup, isPending, error: signupError } = useSignup();
  const [form, setForm] = useState(EMPTY_FORM);
  const [available, setAvailable] = useState({
    nickname: false,
    userId: false,
    email: false,
  });
  const [formError, setFormError] = useState("");

  // 아직 적지 않은 칸은 오류로 보지 않는다.
  const getError = (field: FieldName) =>
    form[field] && validateField(field, form[field], form.password);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();

    const hasError = (Object.keys(form) as FieldName[]).some(
      (field) => !form[field] || getError(field)
    );
    if (hasError) return setFormError("적은 내용을 다시 확인해 주세요.");

    const unchecked = DUPLICATE_FIELDS.find(({ field }) => !available[field]);
    if (unchecked) {
      return setFormError(`${unchecked.label} 중복 확인을 해 주세요.`);
    }

    setFormError("");
    const { nickname, userId, email, password } = form;
    signup({
      nickname,
      userId,
      email,
      password,
      // 세 항목을 모두 체크해야 여기까지 온다.
      ageConfirmed: true,
      termsVersion: LEGAL_VERSIONS.terms,
      privacyVersion: LEGAL_VERSIONS.privacy,
    });
  };

  const errorMessage = formError || signupError?.message;

  return (
    <SubPage title="회원가입">
      <p className={styles.lead}>가입하면 동네 안에서 소식을 올릴 수 있어요.</p>
      <form className={styles.form} onSubmit={handleSubmit}>
        {DUPLICATE_FIELDS.map(({ field, ...rest }) => (
          <DuplicateField
            key={field}
            id={field}
            field={field}
            {...rest}
            value={form[field]}
            onChange={(value) => {
              setForm((prev) => ({ ...prev, [field]: value }));
              setAvailable((prev) => ({ ...prev, [field]: false }));
            }}
            error={getError(field)}
            isAvailable={available[field]}
            onAvailableChange={(isAvailable) =>
              setAvailable((prev) => ({ ...prev, [field]: isAvailable }))
            }
          />
        ))}
        <TextField
          id="password"
          type="password"
          label="비밀번호"
          autoComplete="new-password"
          value={form.password}
          onChange={(event) =>
            setForm((prev) => ({ ...prev, password: event.target.value }))
          }
          error={getError("password")}
          hint="8자 이상, 영문·숫자·특수문자 중 2가지 이상"
          required
        />
        <TextField
          id="confirm-password"
          type="password"
          label="비밀번호 확인"
          autoComplete="new-password"
          value={form.confirmPassword}
          onChange={(event) =>
            setForm((prev) => ({
              ...prev,
              confirmPassword: event.target.value,
            }))
          }
          error={getError("confirmPassword")}
          required
        />

        <ul>
          {CONSENTS.map(({ id, label, href }) => (
            <li key={id} className={styles.consent}>
              <label>
                <input type="checkbox" name={id} required />
                {label}
              </label>
              {href && (
                <Link href={href} target="_blank" aria-label={`${label} 보기`}>
                  보기
                </Link>
              )}
            </li>
          ))}
        </ul>

        {errorMessage && (
          <p role="alert" className={styles.error}>
            <Lines>{errorMessage}</Lines>
          </p>
        )}
        <Button type="submit" wide disabled={isPending}>
          {isPending ? "가입하는 중" : "가입하기"}
        </Button>
      </form>
      <p className={styles.signin}>
        이미 가입했나요?{" "}
        <Link href="/signin">로그인</Link>
      </p>
    </SubPage>
  );
}
