import "server-only";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";

// 서버 전용 클라이언트. SUPABASE_SERVICE_ROLE_KEY는 RLS를 우회하므로
// NEXT_PUBLIC_ 접두사를 붙이거나 브라우저 코드에서 사용하면 안 된다.
export async function createClient() {
  const supabaseUrl = process.env.NEXT_SUPABASE_URL!;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!serviceRoleKey) {
    // 환경 변수를 등록하기 전에 배포해도 동작하도록 기존 키를 사용한다.
    // users 테이블의 RLS는 이 경고가 사라진 뒤에 켜야 한다.
    console.warn(
      "SUPABASE_SERVICE_ROLE_KEY가 없어 anon 키로 Supabase에 연결합니다."
    );
  }

  return createSupabaseClient(
    supabaseUrl,
    serviceRoleKey || process.env.NEXT_SUPABASE_ANON_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } }
  );
}
