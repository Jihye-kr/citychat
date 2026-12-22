-- 세 구역의 채팅방과 체험 방. id는 config/areas.ts의 roomId와 같아야 한다.
--
-- 저장소에 DB 스키마가 없어 코드에서 확인되는 열만 채운다.
-- 다른 필수 열이 있거나 같은 id가 이미 있으면 오류가 나고, 아무것도 추가되지 않는다.
insert into chat_rooms (id, chat_room_name, current_join_num)
overriding system value
values
  (101, '강남역', 0),
  (102, '명동·을지로', 0),
  (103, '여의도', 0),
  (104, '체험 방', 0)
returning id, chat_room_name;
