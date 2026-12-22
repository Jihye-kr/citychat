// 유효성 검증 설정 및 함수들

export const VALIDATION_RULES = {
  nickname: {
    minLength: 2,
    maxLength: 20,
    pattern: /^[a-zA-Z0-9가-힣_]+$/,
    errorMessages: {
      required: "닉네임을 적어 주세요.",
      minLength: "두 글자 이상 적어 주세요.",
      maxLength: "20자까지 쓸 수 있어요.",
      pattern: "한글, 영문, 숫자, 밑줄만 쓸 수 있어요."
    }
  },
  userId: {
    minLength: 4,
    maxLength: 20,
    pattern: /^[a-zA-Z0-9_]+$/,
    errorMessages: {
      required: "아이디를 적어 주세요.",
      minLength: "네 글자 이상 적어 주세요.",
      maxLength: "20자까지 쓸 수 있어요.",
      pattern: "영문, 숫자, 밑줄만 쓸 수 있어요."
    }
  },
  email: {
    pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    errorMessages: {
      required: "이메일을 적어 주세요.",
      pattern: "이메일 주소를 다시 확인해 주세요."
    }
  },
  password: {
    minLength: 8,
    maxLength: 50,
    errorMessages: {
      required: "비밀번호를 적어 주세요.",
      minLength: "8자 이상 적어 주세요.",
      maxLength: "50자까지 쓸 수 있어요.",
      pattern: "영문·숫자·특수문자 중 2가지 이상 넣어 주세요."
    }
  }
} as const;

// 유효성 검증 함수들
export const validators = {
  nickname: (value: string): string => {
    if (!value) return VALIDATION_RULES.nickname.errorMessages.required;
    if (value.length < VALIDATION_RULES.nickname.minLength) {
      return VALIDATION_RULES.nickname.errorMessages.minLength;
    }
    if (value.length > VALIDATION_RULES.nickname.maxLength) {
      return VALIDATION_RULES.nickname.errorMessages.maxLength;
    }
    if (!VALIDATION_RULES.nickname.pattern.test(value)) {
      return VALIDATION_RULES.nickname.errorMessages.pattern;
    }
    return "";
  },

  userId: (value: string): string => {
    if (!value) return VALIDATION_RULES.userId.errorMessages.required;
    if (value.length < VALIDATION_RULES.userId.minLength) {
      return VALIDATION_RULES.userId.errorMessages.minLength;
    }
    if (value.length > VALIDATION_RULES.userId.maxLength) {
      return VALIDATION_RULES.userId.errorMessages.maxLength;
    }
    if (!VALIDATION_RULES.userId.pattern.test(value)) {
      return VALIDATION_RULES.userId.errorMessages.pattern;
    }
    return "";
  },

  email: (value: string): string => {
    if (!value) return VALIDATION_RULES.email.errorMessages.required;
    if (!VALIDATION_RULES.email.pattern.test(value)) {
      return VALIDATION_RULES.email.errorMessages.pattern;
    }
    return "";
  },

  password: (value: string): string => {
    if (!value) return VALIDATION_RULES.password.errorMessages.required;
    if (value.length < VALIDATION_RULES.password.minLength) {
      return VALIDATION_RULES.password.errorMessages.minLength;
    }
    if (value.length > VALIDATION_RULES.password.maxLength) {
      return VALIDATION_RULES.password.errorMessages.maxLength;
    }
    
    // 영문, 숫자, 특수문자 중 2가지 이상 포함 검사
    const hasLetter = /[a-zA-Z]/.test(value);
    const hasNumber = /\d/.test(value);
    const hasSpecial = /[@$!%*?&]/.test(value);
    
    const typeCount = (hasLetter ? 1 : 0) + (hasNumber ? 1 : 0) + (hasSpecial ? 1 : 0);
    
    if (typeCount < 2) {
      return VALIDATION_RULES.password.errorMessages.pattern;
    }
    return "";
  },

  confirmPassword: (value: string, password: string): string => {
    if (!value) return "비밀번호를 한 번 더 적어 주세요.";
    if (value !== password) {
      return "비밀번호가 서로 달라요.";
    }
    return "";
  }
} as const;

// 유효성 검증 헬퍼 함수
export const validateField = (fieldName: keyof typeof validators, value: string, compareValue?: string): string => {
  if (fieldName === "confirmPassword" && compareValue !== undefined) {
    return validators.confirmPassword(value, compareValue);
  }
  return validators[fieldName as Exclude<keyof typeof validators, "confirmPassword">](value);
};
