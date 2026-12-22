"use client";

import { useRouter } from "next/navigation";
import { startTransition } from "react";
import Stage from "./components/friends/Stage";
import TabPage from "./components/layout/TabPage";
import Button from "./components/ui/Button";
import Hero from "./components/ui/Hero";

/** 서버에서 화면을 그리지 못했을 때 */
export default function ErrorPage({ reset }: { reset: () => void }) {
  const router = useRouter();
  // reset만 부르면 서버에는 다시 요청하지 않는다.
  const retry = () =>
    startTransition(() => {
      router.refresh();
      reset();
    });

  return (
    <TabPage backdrop={<Stage friend="cloud" mood="wow" height={440} />}>
      <Hero
        title="화면을 불러오지 못했어요"
        actions={
          <Button icon="retry" onClick={retry}>
            다시 시도
          </Button>
        }
      >
        인터넷을 확인하고 다시 시도해 주세요.
      </Hero>
    </TabPage>
  );
}
