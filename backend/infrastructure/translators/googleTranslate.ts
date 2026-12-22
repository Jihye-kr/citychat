import type { TargetLang } from "@/config/translation";

const TIMEOUT_MS = 10_000;

export async function googleTranslate(
  text: string,
  targetLang: TargetLang
): Promise<string> {
  const response = await fetch(
    `https://translation.googleapis.com/language/translate/v2?key=${process.env.NEXT_PUBLIC_GOOGLE_API_KEY}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ q: text, target: targetLang, format: "text" }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    }
  );
  const body = await response.json();
  if (!response.ok) {
    throw new Error(`Google 번역 ${response.status}: ${body.error?.message}`);
  }
  return body.data.translations[0].translatedText;
}
