-- 회원 탈퇴와 가입 동의 기록.

-- ───────── 가입 동의 ─────────

alter table public.users
  add column terms_version text,
  add column privacy_version text,
  -- 일부만 기록된 회원은 만들 수 없다. 기록을 시작하기 전에 가입했으면 모두 비어 있다.
  add constraint users_consent_complete check (
    num_nulls(
      age_confirmed_at,
      terms_agreed_at, terms_version,
      privacy_agreed_at, privacy_version
    ) in (0, 5)
  );

comment on column public.users.age_confirmed_at is '만 14세 이상이라고 확인한 시각';
comment on column public.users.terms_agreed_at is '이용약관에 동의한 시각';
comment on column public.users.terms_version is '동의한 이용약관의 버전 (config/legal.ts)';
comment on column public.users.privacy_agreed_at is '개인정보 수집과 이용에 동의한 시각';
comment on column public.users.privacy_version is '동의한 개인정보 처리방침의 버전 (config/legal.ts)';

-- ───────── 회원 탈퇴 ─────────

-- 글과 신고는 남기고 개인정보는 지운다. 한 함수에서 처리해 일부만 지워지는 일이 없게 한다.
-- 이미 탈퇴했거나 없는 회원이면 false를 돌려준다.
create function public.delete_account(p_user_id bigint)
returns boolean
language plpgsql
set search_path = ''
as $$
begin
  update public.users
  set user_id = null,
      password = null,
      nickname = null,
      email = null,
      user_role = 'user',
      deleted_flag = true
  where id = p_user_id and not deleted_flag;
  if not found then
    return false;
  end if;

  delete from public.hidden_users
  where user_id = p_user_id or hidden_user_id = p_user_id;
  delete from public.translation_usage where user_id = p_user_id;
  return true;
end
$$;

-- 채팅 서버에 열려 있던 연결로도 탈퇴한 뒤에는 글을 쓸 수 없다.
create function public.reject_chat_from_deleted_user()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  is_deleted boolean;
begin
  -- 행을 잠그고 읽어, 탈퇴와 동시에 들어온 글은 탈퇴가 끝난 뒤의 상태로 확인한다.
  select deleted_flag into is_deleted
  from public.users
  where id = new.user_id
  for key share;
  if is_deleted then
    raise exception '탈퇴한 회원은 글을 쓸 수 없습니다.';
  end if;
  return new;
end
$$;

create trigger chats_reject_deleted_user
before insert on public.chats
for each row execute function public.reject_chat_from_deleted_user();
