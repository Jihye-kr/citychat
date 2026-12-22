import jwt from "jsonwebtoken";
import { AREA_PASS_SECONDS, type Area } from "@/config/areas";

// 로그인 토큰과 같은 키를 쓰므로 audience로 용도를 구분한다.
const AUDIENCE = "area-pass";

export interface AreaPass {
  userId: number;
  roomId: number;
  /** 만료 시각(ms) */
  expiresAt: number;
}

export function areaPassCookieName(roomId: number): string {
  return `area-pass-${roomId}`;
}

export function issueAreaPass(userId: number, area: Area): string {
  return jwt.sign(
    { userId, roomId: area.roomId },
    process.env.JWT_SECRET_KEY || "",
    { audience: AUDIENCE, expiresIn: AREA_PASS_SECONDS }
  );
}

/** 이 사용자가 이 방에 쓸 수 있는 유효한 입장권일 때만 돌려준다. */
export function verifyAreaPass(
  token: string | undefined,
  userId: number,
  roomId: number
): AreaPass | null {
  if (!token) return null;

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET_KEY || "", {
      audience: AUDIENCE,
    });
    if (typeof payload === "string" || payload.exp === undefined) return null;
    if (payload.userId !== userId || payload.roomId !== roomId) return null;

    return { userId, roomId, expiresAt: payload.exp * 1000 };
  } catch {
    return null;
  }
}
