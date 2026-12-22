import Stage from "./components/friends/Stage";
import TabPage from "./components/layout/TabPage";
import { ButtonLink } from "./components/ui/Button";
import Hero from "./components/ui/Hero";

export default function NotFound() {
  return (
    <TabPage backdrop={<Stage friend="cloud" mood="wow" height={440} />}>
      <Hero
        title="길을 잘못 들었어요"
        actions={<ButtonLink href="/">톡방 보러 가기</ButtonLink>}
      >
        주소가 바뀌었거나 없는 화면이에요.
      </Hero>
    </TabPage>
  );
}
