-- 번역 저장과 하루 사용 한도.

-- 한 번 번역한 글은 언어마다 하나씩 저장해 모두가 다시 쓴다.
create table public.chat_translations (
  chat_id bigint not null references public.chats (id) on delete cascade,
  target_lang text not null check (target_lang in ('ko', 'en')),
  translated_text text not null,
  created_at timestamptz not null default now(),
  primary key (chat_id, target_lang)
);

-- 저장된 번역을 다시 볼 때는 세지 않고, 유료 API를 부를 때만 센다.
create table public.translation_usage (
  user_id bigint not null references public.users (id) on delete cascade,
  used_on date not null,
  used_count integer not null check (used_count >= 0),
  primary key (user_id, used_on)
);

comment on column public.translation_usage.used_on is '한국 시간 기준 날짜';

alter table public.chat_translations enable row level security;
alter table public.translation_usage enable row level security;

-- 오늘 한도가 남아 있으면 한 번 쓰고 그 날짜를, 다 썼으면 null을 돌려준다.
-- 확인과 증가를 한 문장으로 처리해, 동시에 요청해도 한도를 넘지 않는다.
create function public.use_translation_quota(p_user_id bigint, p_daily_limit integer)
returns date
language sql
set search_path = ''
as $$
  insert into public.translation_usage as u (user_id, used_on, used_count)
  select p_user_id, (now() at time zone 'Asia/Seoul')::date, 1
  where p_daily_limit > 0
  on conflict (user_id, used_on) do update
    set used_count = u.used_count + 1
    where u.used_count < p_daily_limit
  returning used_on
$$;

-- 번역에 실패하면 쓴 횟수를 되돌린다. 자정을 넘겨도 쓴 날짜에서 뺀다.
create function public.refund_translation_quota(p_user_id bigint, p_used_on date)
returns void
language sql
set search_path = ''
as $$
  update public.translation_usage
  set used_count = used_count - 1
  where user_id = p_user_id and used_on = p_used_on and used_count > 0
$$;
