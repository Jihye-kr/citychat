import { User } from "@/backend/domain/entities/User";
import { SignupConsent, UserRepository } from "@/backend/domain/repositories/UserRepository";
import { SupabaseClient } from "@supabase/supabase-js";
import { GetUserCriteria } from "./criteria/GetUserCriteria";

interface UserTable {
  id: number;
  user_id: string;
  password: string;
  nickname: string;
  email: string;
  language: "ko" | "en";
  deleted_flag: boolean;
  user_role: "user" | "admin";
  demo_role: "guest" | "persona" | null;
}

export class SbUserRepository implements UserRepository {
  constructor(private supabase: SupabaseClient) {}

  private mapToUserTable(user: User): Omit<UserTable, "id" | "demo_role"> {
    return {
      user_id: user.userId,
      password: user.password,
      nickname: user.nickname,
      email: user.email,
      language: user.language,
      deleted_flag: user.deletedFlag,
      user_role: user.userRole,
    };
  }

  private mapToUser(userTable: UserTable): User {
    return new User(
      userTable.id,
      userTable.user_id,
      userTable.password,
      userTable.nickname,
      userTable.email,
      userTable.language,
      userTable.deleted_flag,
      userTable.user_role,
      userTable.demo_role === "guest"
    );
  }

  private buildUserQuery(
    base: string,
    selectStr: string,
    criteria: GetUserCriteria
  ) {
    let query = this.supabase.from(base).select(selectStr);

    if (!criteria) {
      return query;
    }

    if (criteria.id) {
      query = query.eq("id", criteria.id);
    }

    if (criteria.email) {
      query = query.eq("email", criteria.email);
    }

    if (criteria.userid) {
      query = query.eq("user_id", criteria.userid);
    }

    if (criteria.nickname) {
      query = query.eq("nickname", criteria.nickname);
    }

    return query;
  }

  async create(user: User, consent: SignupConsent): Promise<User> {
    const agreedAt = consent.agreedAt.toISOString();
    const userTableData = {
      ...this.mapToUserTable(user),
      age_confirmed_at: agreedAt,
      terms_agreed_at: agreedAt,
      terms_version: consent.termsVersion,
      privacy_agreed_at: agreedAt,
      privacy_version: consent.privacyVersion,
    };

    const { data, error } = await this.supabase
      .from("users")
      .insert([userTableData])
      .select()
      .single();

    if (error) throw new Error(error.message);
    return this.mapToUser(data as UserTable);
  }

  /** 테스트 유저를 새로 만든다. 한 시간 한도에 닿았으면 null */
  async createDemoGuest(hourlyLimit: number): Promise<User | null> {
    const { data, error } = await this.supabase
      .rpc("create_demo_guest", { p_hourly_limit: hourlyLimit })
      .maybeSingle();

    if (error) throw new Error(error.message);
    return data ? this.mapToUser(data as UserTable) : null;
  }

  async update(user: User): Promise<User> {
    const userTableData = this.mapToUserTable(user);

    const { data, error } = await this.supabase
      .from("users")
      .update(userTableData)
      .eq("id", user.id)
      .eq("deleted_flag", false)
      .select()
      .single();

    if (error) throw new Error(error.message);
    return this.mapToUser(data as UserTable);
  }

  // 쓴 글이 남으므로 행은 지우지 않고 개인정보만 지운다.
  async delete(id: number): Promise<boolean> {
    const { data, error } = await this.supabase.rpc("delete_account", {
      p_user_id: id,
    });

    if (error) throw new Error(error.message);
    return data;
  }

  async findOneByCriteria(criteria: GetUserCriteria): Promise<User | null> {
    const { data, error } = await this.buildUserQuery("users", "*", criteria)
      .eq("deleted_flag", false)
      .maybeSingle();

    if (error) throw new Error(error.message);
    if (!data) return null;

    return this.mapToUser(data as unknown as UserTable);
  }
}
