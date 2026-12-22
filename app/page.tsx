import SharedPageLayout from "./SharedPageLayout";
import AreaPicker from "./components/area/AreaPicker";

export default function Home() {
  return (
    <SharedPageLayout title="우리 동네 채팅방">
      <AreaPicker />
    </SharedPageLayout>
  );
}
