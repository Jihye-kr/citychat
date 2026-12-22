-- 시연용 톡방, 테스트 유저, 매시간 더하는 대화.
--
-- 시연용 글은 실제 톡방과 다른 방(201~204)에만 저장한다. 실제 회원의 글과 섞이지 않게
-- 트리거로 막으므로, 채팅 서버나 앱이 방 번호를 잘못 보내도 저장되지 않는다.

-- ───────── 시연용 방과 사람 ─────────

alter table public.chat_rooms add column is_demo boolean not null default false;

-- id는 실제 방 번호 + 100이다. config/demo.ts와 맞춘다.
insert into public.chat_rooms (id, chat_room_name, is_demo)
values
  (201, '강남역 (시연)', true),
  (202, '명동·을지로 (시연)', true),
  (203, '여의도 (시연)', true),
  (204, '체험 방 (시연)', true);

alter table public.users
  add column demo_role text check (demo_role in ('guest', 'persona')),
  -- 시연용 계정은 운영자가 될 수 없다.
  add constraint users_demo_not_admin check (demo_role is null or user_role = 'user');

comment on column public.users.demo_role is
  'guest: 테스트 유저 버튼으로 들어온 사람, persona: 시연용 대화에 나오는 가상의 사람, null: 실제 회원';

create index users_guest_created_at_idx on public.users (created_at) where demo_role = 'guest';

-- 비밀번호 자리에 bcrypt 해시가 아닌 값을 넣어, 어떤 비밀번호로도 로그인할 수 없게 한다.
-- user_id는 config/demo.ts의 PERSONAS와 같아야 한다.
insert into public.users (user_id, nickname, email, password, demo_role)
select id, nickname, id || '@demo.invalid', '!', 'persona'
from (values
  ('demo_p01', '강남사는직장인'),
  ('demo_p02', '하루두커피'),
  ('demo_p03', '신논현주민'),
  ('demo_p04', '퇴근은언제'),
  ('demo_p05', '약속은11번출구'),
  ('demo_p06', '을지로3가'),
  ('demo_p07', '골목산책'),
  ('demo_p08', '명동출근러'),
  ('demo_p09', '필름카메라'),
  ('demo_p10', 'Emma_in_Seoul'),
  ('demo_p11', '여의도점심팟'),
  ('demo_p12', '한강러닝'),
  ('demo_p13', '샛강산책'),
  ('demo_p14', '주말엔한강'),
  ('demo_p15', 'Leo_travels')
) as persona (id, nickname);

-- ───────── 시연용 방에는 시연용 계정만, 실제 방에는 실제 회원만 ─────────

create function public.reject_chat_in_wrong_room()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if (select demo_role is not null from public.users where id = new.user_id)
    <> (select is_demo from public.chat_rooms where id = new.chat_room_id)
  then
    raise exception '시연용 톡방과 실제 톡방의 글은 섞을 수 없습니다.';
  end if;
  return new;
end
$$;

create trigger chats_reject_wrong_room
before insert on public.chats
for each row execute function public.reject_chat_in_wrong_room();

-- ───────── 테스트 유저 ─────────

-- 누를 때마다 새 계정을 만든다. 최근 한 시간에 만든 수가 한도에 닿으면 아무것도 돌려주지 않는다.
create function public.create_demo_guest(p_hourly_limit integer)
returns setof public.users
language plpgsql
set search_path = ''
as $$
declare
  v_key text := substr(replace(gen_random_uuid()::text, '-', ''), 1, 14);
begin
  -- 동시에 눌러도 한도를 넘지 않게 한 명씩 처리한다.
  perform pg_advisory_xact_lock(hashtext('create_demo_guest'));
  if (
    select count(*) from public.users
    where demo_role = 'guest' and created_at > now() - interval '1 hour'
  ) >= p_hourly_limit then
    return;
  end if;

  return query
  insert into public.users (user_id, nickname, email, password, demo_role)
  values (
    'guest_' || v_key,
    '테스트유저_' || substr(v_key, 1, 8),
    'guest_' || v_key || '@demo.invalid',
    '!',
    'guest'
  )
  returning *;
end
$$;

-- 테스트 유저는 한 사람의 한도와 함께, 테스트 유저 전체가 나눠 쓰는 하루 한도도 지킨다.
create function public.use_demo_translation_quota(
  p_user_id bigint,
  p_daily_limit integer,
  p_total_limit integer
)
returns date
language plpgsql
set search_path = ''
as $$
begin
  perform pg_advisory_xact_lock(hashtext('use_demo_translation_quota'));
  if (
    select coalesce(sum(t.used_count), 0)
    from public.translation_usage t
    join public.users u on u.id = t.user_id
    where u.demo_role = 'guest'
      and t.used_on = (now() at time zone 'Asia/Seoul')::date
  ) >= p_total_limit then
    return null;
  end if;
  return public.use_translation_quota(p_user_id, p_daily_limit);
end
$$;

-- ───────── 매시간 더하는 대화 ─────────

-- 방마다 한 시간에 한 번만 더한다. 화면에 보이지 않는 출처를 여기에 남긴다.
create table public.demo_runs (
  chat_room_id bigint not null references public.chat_rooms (id),
  slot timestamptz not null,
  facts jsonb not null,
  created_at timestamptz not null default now(),
  primary key (chat_room_id, slot)
);

comment on column public.demo_runs.slot is '대화를 더한 시각(정시)';
comment on column public.demo_runs.facts is '대화의 바탕이 된 사실과 출처. 확인용이며 화면에 보이지 않는다.';

alter table public.demo_runs enable row level security;

-- p_chats: [{ author, content, sent_at, reply_to, tags }] 보낸 시각 순서.
-- reply_to는 같은 배열에서 답글을 달 글의 자리(0부터)다.
-- 글과 실행 기록을 함께 저장한다. 이미 더한 시간이면 false를 돌려준다.
create function public.add_demo_chats(
  p_room_id bigint,
  p_slot timestamptz,
  p_facts jsonb,
  p_chats jsonb
)
returns boolean
language plpgsql
set search_path = ''
as $$
declare
  v_ids bigint[] := '{}';
  v_id bigint;
  v_chat jsonb;
begin
  insert into public.demo_runs (chat_room_id, slot, facts)
  values (p_room_id, p_slot, p_facts)
  on conflict do nothing;
  if not found then
    return false;
  end if;

  for v_chat in
    select value from jsonb_array_elements(p_chats) with ordinality order by ordinality
  loop
    insert into public.chats (chat_room_id, user_id, content, sent_at, parent_chat_id)
    values (
      p_room_id,
      (
        select id from public.users
        where user_id = v_chat ->> 'author' and demo_role = 'persona'
      ),
      v_chat ->> 'content',
      (v_chat ->> 'sent_at')::timestamptz,
      v_ids[(v_chat ->> 'reply_to')::integer + 1]
    )
    returning id into v_id;
    v_ids := v_ids || v_id;

    insert into public.tags (tag_name)
    select distinct jsonb_array_elements_text(v_chat -> 'tags')
    on conflict (tag_name) do nothing;
    insert into public.chat_tags (chat_id, tag_id)
    select v_id, t.id
    from public.tags t
    where t.tag_name in (select jsonb_array_elements_text(v_chat -> 'tags'));
  end loop;
  return true;
end
$$;

-- 테스트 유저의 글은 하루, 시연용 대화는 7일, 쓰지 않는 테스트 유저는 30일 뒤에 지운다.
create function public.clean_demo()
returns void
language plpgsql
set search_path = ''
as $$
declare
  v_chat_ids bigint[];
  v_guest_ids bigint[];
begin
  select coalesce(array_agg(c.id), '{}') into v_chat_ids
  from public.chats c
  join public.users u on u.id = c.user_id
  where (u.demo_role = 'guest' and c.sent_at < now() - interval '1 day')
    or (u.demo_role = 'persona' and c.sent_at < now() - interval '7 days');

  update public.chats set parent_chat_id = null where parent_chat_id = any (v_chat_ids);
  delete from public.reports where chat_id = any (v_chat_ids);
  delete from public.chat_tags where chat_id = any (v_chat_ids);
  delete from public.chats where id = any (v_chat_ids);
  delete from public.demo_runs where slot < now() - interval '7 days';

  select coalesce(array_agg(u.id), '{}') into v_guest_ids
  from public.users u
  where u.demo_role = 'guest'
    and u.created_at < now() - interval '30 days'
    and not exists (select from public.chats c where c.user_id = u.id);

  delete from public.reports where reporter_id = any (v_guest_ids);
  delete from public.hidden_users
  where user_id = any (v_guest_ids) or hidden_user_id = any (v_guest_ids);
  delete from public.users where id = any (v_guest_ids);
end
$$;

-- ───────── 이미 있는 함수 고치기 ─────────

-- 매시간 더하는 대화는 한 시간 동안 나눠 보이도록 보낸 시각이 조금 뒤다. 그 태그는 아직 세지 않는다.
create or replace function public.get_top_tags_by_room(room_id bigint)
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
    and c.sent_at between now() - interval '30 days' and now()
  group by t.id
  order by count(*) desc, max(c.sent_at) desc
  limit 10
$$;

-- 테스트 유저는 시연용 글만, 실제 회원은 실제 글만 신고할 수 있다.
create or replace function public.report_chat(p_chat_id bigint, p_reporter_id bigint)
returns boolean
language plpgsql
set search_path = ''
as $$
begin
  -- 신고하는 순간에 운영자가 글을 가리면, 그 처리가 끝난 뒤에 다시 확인한다.
  perform from public.chats c
  where c.id = p_chat_id
    and not c.deleted_flag
    and c.user_id <> p_reporter_id
    and (select r.is_demo from public.chat_rooms r where r.id = c.chat_room_id)
      = (select u.demo_role is not null from public.users u where u.id = p_reporter_id)
  for share;
  if not found then
    return false;
  end if;

  insert into public.reports (chat_id, reporter_id)
  values (p_chat_id, p_reporter_id)
  on conflict (chat_id, reporter_id) do nothing;
  return true;
end
$$;

-- 실제 톡방의 신고를 먼저 보여준다. 시연용 신고가 많아도 실제 신고가 목록에서 밀려나지 않는다.
create or replace function public.get_reported_chats(p_is_open boolean, p_limit integer)
returns table (
  chat_id bigint,
  chat_room_id bigint,
  content text,
  sent_at timestamptz,
  sender_nickname text,
  report_count bigint,
  status text
)
language sql
stable
set search_path = ''
as $$
  select
    c.id, c.chat_room_id, c.content, c.sent_at, u.nickname, count(*),
    -- 처리한 뒤에 새 신고가 들어온 글은 다시 확인할 글이 된다.
    case when bool_or(r.status = 'open') then 'open' else min(r.status) end
  from public.reports r
  join public.chats c on c.id = r.chat_id
  join public.chat_rooms room on room.id = c.chat_room_id
  join public.users u on u.id = c.user_id
  group by c.id, u.id, room.id
  having bool_or(r.status = 'open') = p_is_open
  order by
    room.is_demo,
    case when p_is_open then count(*) end desc,
    case when p_is_open then min(r.created_at) end,
    max(r.handled_at) desc
  limit p_limit
$$;
