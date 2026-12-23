-- 대화를 매시간 더하지 않으므로, 시연용 대화와 그 출처는 지우지 않고 남겨 둔다.
-- 테스트 유저의 글은 하루, 쓰지 않는 테스트 유저는 30일 뒤에 지운다.
create or replace function public.clean_demo()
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
  where u.demo_role = 'guest' and c.sent_at < now() - interval '1 day';

  update public.chats set parent_chat_id = null where parent_chat_id = any (v_chat_ids);
  delete from public.reports where chat_id = any (v_chat_ids);
  delete from public.chat_tags where chat_id = any (v_chat_ids);
  delete from public.chats where id = any (v_chat_ids);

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
