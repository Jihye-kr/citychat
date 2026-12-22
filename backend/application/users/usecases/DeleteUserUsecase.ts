import bcrypt from "bcryptjs";
import { UserRepository } from "@/backend/domain/repositories/UserRepository";

export type DeleteUserResult = "deleted" | "wrong-password" | "not-found";

export class DeleteUserUsecase {
  constructor(private userRepository: UserRepository) {}

  async execute(id: number, password: string): Promise<DeleteUserResult> {
    const user = await this.userRepository.findOneByCriteria({ id });
    if (!user) return "not-found";
    if (!(await bcrypt.compare(password, user.password))) {
      return "wrong-password";
    }
    return (await this.userRepository.delete(id)) ? "deleted" : "not-found";
  }
}
