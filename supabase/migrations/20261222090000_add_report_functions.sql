-- 신고 접수와 운영자의 처리.
--
-- 글과 신고를 함께 바꿔야 하므로 함수 하나로 묶는다. 중간에 실패하면 둘 다 바뀌지 않는다.

-- 같은 사람이 같은 글을 여러 번 신고해도 한 번으로 센다.
-- 글이 없거나 이미 가려졌거나 자기 글이면 false를 돌려준다.
create function public.report_chat(p_chat_id bigint, p_reporter_id bigint)
returns boolean
language plpgsql
set search_path = ''
as $$
begin
  -- 신고하는 순간에 운영자가 글을 가리면, 그 처리가 끝난 뒤에 다시 확인한다.
  perform from public.chats
  where id = p_chat_id and not deleted_flag and user_id <> p_reporter_id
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

-- p_is_open이 true면 확인할 글을 신고가 많은 순으로, false면 처리한 글을 최근 순으로 돌려준다.
create function public.get_reported_chats(p_is_open boolean, p_limit integer)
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
  join public.users u on u.id = c.user_id
  group by c.id, u.id
  having bool_or(r.status = 'open') = p_is_open
  order by
    case when p_is_open then count(*) end desc,
    case when p_is_open then min(r.created_at) end,
    max(r.handled_at) desc
  limit p_limit
$$;

-- hidden이면 글을 가리고, dismissed나 open이면 다시 보인다. 신고가 없는 글이면 false를 돌려준다.
-- 글의 행은 지우지 않는다. 지우면 순서 번호가 비어 빠진 글로 오해할 수 있다.
create function public.set_reported_chat_status(
  p_chat_id bigint,
  p_admin_id bigint,
  p_status text
)
returns boolean
language plpgsql
set search_path = ''
as $$
begin
  update public.chats c
  set deleted_flag = (p_status = 'hidden')
  where c.id = p_chat_id
    and exists (select from public.reports r where r.chat_id = c.id);
  if not found then
    return false;
  end if;

  update public.reports
  set
    status = p_status,
    handled_by = case when p_status <> 'open' then p_admin_id end,
    handled_at = case when p_status <> 'open' then now() end
  where chat_id = p_chat_id;
  return true;
end
$$;
