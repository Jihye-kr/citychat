/** 브라우저가 위치 허용을 물어볼 차례인지 확인한다. 알 수 없으면 물어본다고 본다. */
export async function needsLocationPrompt(): Promise<boolean> {
  try {
    const { state } = await navigator.permissions.query({
      name: "geolocation",
    });
    return state === "prompt";
  } catch {
    return true;
  }
}
