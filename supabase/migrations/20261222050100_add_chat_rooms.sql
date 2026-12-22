-- 세 구역의 채팅방과 체험 방. id는 config/areas.ts의 roomId와 같아야 한다.
insert into public.chat_rooms (id, chat_room_name)
values
  (101, '강남역'),
  (102, '명동·을지로'),
  (103, '여의도'),
  (104, '체험 방');
