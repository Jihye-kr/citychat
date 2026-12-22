import { GetUserCriteria } from "@/backend/infrastructure/repositories/criteria/GetUserCriteria";
import { User } from "../entities/User";

/** 가입할 때 확인한 나이와 동의한 문서 */
export interface SignupConsent {
    agreedAt: Date;
    termsVersion: string;
    privacyVersion: string;
}

export interface UserRepository {
    // 사용자 생성
    create(user: User, consent: SignupConsent): Promise<User>;
    // 사용자 수정
    update(user: User): Promise<User>;
    // 사용자 탈퇴 (개인정보 삭제)
    // 이미 탈퇴한 사용자면 false
    delete(id: number): Promise<boolean>;

    // 사용자 단일 조회 (조건 이용)
    // 조건 : id, 사용자 id, 닉네임, 이메일
    findOneByCriteria(criteria: GetUserCriteria): Promise<User | null>;
}
