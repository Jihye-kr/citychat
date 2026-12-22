export interface SignupRequestDto {
    userId: string;
    password: string;
    nickname: string;
    email: string;
    ageConfirmed: boolean;
    /** 가입 화면에서 보여준 문서의 버전 (config/legal.ts) */
    termsVersion: string;
    privacyVersion: string;
}
