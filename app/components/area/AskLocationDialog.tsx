import Button from "../ui/Button";
import Dialog from "../ui/Dialog";

/** 브라우저가 위치를 묻기 전에 왜 묻는지 알려준다. */
export default function AskLocationDialog({
  onClose,
  onConfirm,
}: {
  onClose: () => void;
  onConfirm: () => void;
}) {
  return (
    <Dialog
      friend={{ id: "cloud", mood: "side" }}
      title="위치를 한 번 확인할게요"
      description="다음 창에서 허용을 눌러 주세요. 좌표는 이 기기 밖으로 보내지 않아요."
      onClose={onClose}
      actions={
        <>
          <Button variant="line" onClick={onClose}>
            나중에
          </Button>
          <Button onClick={onConfirm}>계속하기</Button>
        </>
      }
    />
  );
}
