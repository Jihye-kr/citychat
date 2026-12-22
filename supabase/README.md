# 데이터베이스

`migrations/`의 파일을 순서대로 실행하면 빈 Supabase 프로젝트에 전체 DB가 만들어집니다. 이미 테이블이 있는 DB에서는 첫 파일이 아무것도 바꾸지 않고 멈춥니다.

## 바꾸는 방법

이미 적용한 파일은 고치지 말고 새 파일을 추가합니다.

```bash
npx supabase migration new <이름>
npx supabase db push --dry-run   # 적용될 파일 확인
npx supabase db push
```

새 테이블을 만들 때는 같은 파일에서 `enable row level security`를 켭니다. 권한은 기본으로 `service_role`에만 주어집니다.

Supabase의 GitHub 연동에서 "Deploy to production"이 켜져 있으면, `main`에 병합할 때 연결된 프로젝트에 자동으로 적용됩니다.

## 접근 규칙

- 브라우저는 DB에 직접 연결하지 않습니다. `anon`과 `authenticated`에는 권한이 없습니다.
- 앱 서버와 소켓 서버만 `SUPABASE_SERVICE_ROLE_KEY`로 접근합니다. 이 키에는 `NEXT_PUBLIC_`을 붙이지 않습니다.
- 채팅방 101~104의 번호는 `config/areas.ts`와 같아야 합니다.

## 운영자 정하기

가입 화면으로는 운영자가 될 수 없습니다. 먼저 일반 회원으로 가입한 뒤, Supabase의 SQL Editor에서 아래 문장을 실행합니다. 이 저장소에는 실제 아이디를 적지 않습니다.

```sql
update public.users set user_role = 'admin' where user_id = '<로그인 아이디>';
```

앱에서 로그아웃했다가 다시 로그인하면 내 정보에 "신고 확인"이 보입니다. 운영자를 그만둘 때는 `'admin'`을 `'user'`로 바꿔 실행합니다. 서버가 요청마다 DB를 확인하므로 바로 적용됩니다.

운영자는 모든 구역(101~103번 방)의 입장권을 시간 제한 없이 가진 것으로 처리합니다. 위치는 확인하지 않습니다. 욕설 검사는 운영자에게도 똑같이 적용됩니다.

## 나중에 추가할 것

메시지 순서 번호, 중복 저장 방지, 재연결 복구에 필요한 열과 제약은 일부러 넣지 않았습니다. 해당 기능을 만들 때 새 마이그레이션으로 추가합니다.
