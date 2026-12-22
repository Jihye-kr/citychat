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

## 나중에 추가할 것

메시지 순서 번호, 중복 저장 방지, 재연결 복구에 필요한 열과 제약은 일부러 넣지 않았습니다. 해당 기능을 만들 때 새 마이그레이션으로 추가합니다.
