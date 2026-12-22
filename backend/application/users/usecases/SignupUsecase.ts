import { User } from "@/backend/domain/entities/User";
import { UserRepository } from "@/backend/domain/repositories/UserRepository";
import { SignupRequestDto } from "../dtos/SignupRequestDto";
import { SignupResponseDto } from "../dtos/SignupResponseDto";
import { LEGAL_VERSIONS } from "@/config/legal";
import bcrypt from "bcryptjs";

export class SignupUsecase {
  constructor(private userRepository: UserRepository) {}

  async execute(request: SignupRequestDto): Promise<SignupResponseDto> {
    if (request.ageConfirmed !== true) {
      return {
        success: false,
        message: "만 14세 이상만 가입할 수 있어요.",
      };
    }
    // 화면을 연 뒤에 문서가 바뀌었으면, 읽지 않은 문서에 동의한 것으로 남기지 않는다.
    if (
      request.termsVersion !== LEGAL_VERSIONS.terms ||
      request.privacyVersion !== LEGAL_VERSIONS.privacy
    ) {
      return {
        success: false,
        message: "약관이 바뀌었어요. 새로고침한 뒤 다시 확인해 주세요.",
      };
    }

    try {
      const existingUser = await this.userRepository.findOneByCriteria({
        userid: request.userId,
      });
      if (existingUser) {
        return {
          success: false,
          message: "이미 존재하는 사용자 ID입니다.",
        };
      }

      const hashedPassword = await bcrypt.hash(request.password, 10);

      const newUser = new User(
        0,
        request.userId,
        hashedPassword,
        request.nickname,
        request.email,
        "ko",
        false,
        "user"
      );

      const createdUser = await this.userRepository.create(newUser, {
        agreedAt: new Date(),
        termsVersion: request.termsVersion,
        privacyVersion: request.privacyVersion,
      });

      const { password: _, ...userWithoutPassword } = createdUser;

      return {
        success: true,
        message: "회원가입이 완료되었습니다.",
        user: userWithoutPassword,
      };
    } catch (error) {
      return {
        success: false,
        message: "회원가입 중 오류가 발생했습니다.",
      };
    }
  }
}

