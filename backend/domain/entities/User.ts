export class User {
  constructor(
    public id: number,
    public userId: string,
    public password: string,
    public nickname: string,
    public email: string,
    public language: "ko" | "en" = "ko",
    public deletedFlag: boolean = false,
    public userRole: "user" | "admin" = "user",
    /** 테스트 유저 버튼으로 들어온 사람 */
    public isDemoGuest: boolean = false
  ) {}
}

