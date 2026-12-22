/** 한 사람이 하루에 새로 번역할 수 있는 횟수. 저장된 번역은 세지 않는다. */
export const DAILY_TRANSLATION_LIMIT = 30;

export const TARGET_LANGS = ["ko", "en"] as const;
export type TargetLang = (typeof TARGET_LANGS)[number];
