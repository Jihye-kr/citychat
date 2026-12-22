-- citychat 1차 버전의 테이블과 접근 권한.
--
-- 앱 서버와 소켓 서버만 service_role 키로 DB에 접근한다. 브라우저는 앱의 API만 쓰므로
-- anon과 authenticated에는 어떤 권한도 주지 않는다. (파일 끝의 "접근 권한")

-- 예전 스키마가 남은 DB에서는 아무것도 바꾸지 않고 멈춘다.
do $$
begin
  if exists (select from pg_tables where schemaname = 'public') then
    raise exception 'public 스키마에 이미 테이블이 있습니다. 빈 프로젝트에서 실행하세요.';
  end if;
end
$$;

-- ───────── 회원 ─────────

create table public.users (
  id bigint generated always as identity primary key,
  user_id text unique check (user_id ~ '^[a-zA-Z0-9_]{4,20}$'),
  password text,
  nickname text unique check (nickname ~ '^[a-zA-Z0-9가-힣_]{2,20}$'),
  email text unique check (char_length(email) <= 254),
  language text not null default 'ko' check (language in ('ko', 'en')),
  user_role text not null default 'user' check (user_role in ('user', 'admin')),
  age_confirmed_at timestamptz,
  terms_agreed_at timestamptz,
  privacy_agreed_at timestamptz,
  created_at timestamptz not null default now(),
  deleted_flag boolean not null default false,
  -- 탈퇴하면 글은 남기고 개인정보는 지운다.
  constraint users_personal_data check (
    case when deleted_flag
      then num_nonnulls(user_id, password, nickname, email) = 0
      else num_nulls(user_id, password, nickname, email) = 0
    end
  )
);

comment on column public.users.user_id is '로그인할 때 쓰는 아이디';
comment on column public.users.password is 'bcrypt 해시';
comment on column public.users.age_confirmed_at is
  '만 14세 이상이라고 확인한 시각. 가입 화면이 값을 보내기 시작하면 필수로 바꾼다.';
comment on column public.users.terms_agreed_at is
  '이용약관에 동의한 시각. 가입 화면이 값을 보내기 시작하면 필수로 바꾼다.';
comment on column public.users.privacy_agreed_at is
  '개인정보 수집과 이용에 동의한 시각. 가입 화면이 값을 보내기 시작하면 필수로 바꾼다.';

-- 다른 사람의 글을 보지 않으려고 숨긴 목록
create table public.hidden_users (
  user_id bigint not null references public.users (id),
  hidden_user_id bigint not null references public.users (id),
  created_at timestamptz not null default now(),
  primary key (user_id, hidden_user_id),
  check (user_id <> hidden_user_id)
);

-- ───────── 채팅 ─────────

-- id는 앱의 config/areas.ts와 맞춰야 하므로 직접 정한다.
create table public.chat_rooms (
  id bigint primary key,
  chat_room_name text not null unique
);

create table public.chats (
  id bigint generated always as identity primary key,
  chat_room_id bigint not null references public.chat_rooms (id),
  user_id bigint not null references public.users (id),
  content_type text not null default 'text' check (content_type = 'text'),
  content text not null check (char_length(content) <= 2000),
  parent_chat_id bigint references public.chats (id),
  sent_at timestamptz not null default now(),
  deleted_flag boolean not null default false
);

comment on column public.chats.parent_chat_id is '답글을 단 원래 글';
comment on column public.chats.deleted_flag is '운영자가 가린 글. 행은 지우지 않는다.';

create index chats_room_sent_at_idx on public.chats (chat_room_id, sent_at);
create index chats_user_sent_at_idx on public.chats (user_id, sent_at);

create table public.tags (
  id bigint generated always as identity primary key,
  tag_name text not null unique
);

create table public.chat_tags (
  chat_id bigint not null references public.chats (id),
  tag_id bigint not null references public.tags (id),
  primary key (chat_id, tag_id)
);

create index chat_tags_tag_idx on public.chat_tags (tag_id);

-- 최근 30일 동안 방에서 많이 쓴 태그 10개
create function public.get_top_tags_by_room(room_id bigint)
returns table (tag text)
language sql
stable
set search_path = ''
as $$
  select t.tag_name
  from public.chats c
  join public.chat_tags ct on ct.chat_id = c.id
  join public.tags t on t.id = ct.tag_id
  where c.chat_room_id = room_id
    and not c.deleted_flag
    and c.sent_at >= now() - interval '30 days'
  group by t.id
  order by count(*) desc, max(c.sent_at) desc
  limit 10
$$;

-- ───────── 신고 ─────────

create table public.reports (
  id bigint generated always as identity primary key,
  chat_id bigint not null references public.chats (id),
  reporter_id bigint not null references public.users (id),
  created_at timestamptz not null default now(),
  -- open: 처리 전, hidden: 글을 가림, dismissed: 문제없음
  status text not null default 'open' check (status in ('open', 'hidden', 'dismissed')),
  handled_by bigint references public.users (id),
  handled_at timestamptz,
  unique (chat_id, reporter_id),
  check ((status = 'open') = (handled_at is null)),
  check ((handled_by is null) = (handled_at is null))
);

create index reports_open_idx on public.reports (created_at) where status = 'open';

-- ───────── 접근 권한 ─────────
-- RLS를 켜고 정책을 만들지 않으면 service_role 외에는 어떤 행도 볼 수 없다.
-- 테이블 권한도 함께 없애서, 나중에 정책을 잘못 추가해도 바로 공개되지 않게 한다.

alter table public.users enable row level security;
alter table public.hidden_users enable row level security;
alter table public.chat_rooms enable row level security;
alter table public.chats enable row level security;
alter table public.tags enable row level security;
alter table public.chat_tags enable row level security;
alter table public.reports enable row level security;

revoke all on all tables in schema public from anon, authenticated;
revoke all on all sequences in schema public from anon, authenticated;
revoke all on all functions in schema public from public, anon, authenticated;

grant usage on schema public to service_role;
grant select, insert, update, delete on all tables in schema public to service_role;
grant usage on all sequences in schema public to service_role;
grant execute on function public.get_top_tags_by_room (bigint) to service_role;

-- 다음 마이그레이션에서 만드는 것도 같은 규칙을 따른다. RLS는 테이블마다 직접 켜야 한다.
alter default privileges in schema public revoke all on tables from anon, authenticated;
alter default privileges in schema public revoke all on sequences from anon, authenticated;
alter default privileges in schema public revoke all on functions from anon, authenticated;
alter default privileges revoke execute on functions from public;
alter default privileges in schema public
  grant select, insert, update, delete on tables to service_role;
alter default privileges in schema public grant usage on sequences to service_role;
alter default privileges in schema public grant execute on functions to service_role;
