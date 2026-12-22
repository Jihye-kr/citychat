import type { SupabaseClient } from "@supabase/supabase-js";

/** 토큰 속 권한은 발급된 뒤에 바뀌었을 수 있어, 요청할 때마다 DB에서 확인한다. */
export async function isAdmin(
  supabase: SupabaseClient,
  userId: number
): Promise<boolean> {
  const { data, error } = await supabase
    .from("users")
    .select("id")
    .eq("id", userId)
    .eq("user_role", "admin")
    .eq("deleted_flag", false)
    .maybeSingle();
  if (error) throw error;
  return data !== null;
}
