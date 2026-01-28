import { useEffect, useState } from "react";
import { Modal } from "../../../components/modal";
import { Button, Input } from "../../../components/ui";

interface QueueNmModalProps {
  isOpen: boolean;
  onClose: () => void;
  data: any;
}

const QueueNmModal: React.FC<QueueNmModalProps> = ({
  isOpen,
  onClose,
  data = {},
}) => {
  const [modalTitle, setModalTitle] = useState<string>("");
  const [queueNm, setQueueNm] = useState<string>("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setModalTitle(`${data.type} Queue 이름`);
      setQueueNm(data.queueNm);
      setCopied(false);
    } else {
      setCopied(false);
    }
  }, [isOpen, data]);

  const handleCopy = () => {
    navigator.clipboard.writeText(queueNm);
    setCopied(true);
  };

  return (
    <Modal
      width={700}
      isOpen={isOpen}
      onClose={onClose}
      zIndex={1000}
      title={modalTitle}
      footer={
        <>
          <Button label={"닫기"} onClick={onClose} />
        </>
      }
    >
      <div className="mu-dialog-content">
        <div className="mu-dialog-input-wrapper">
          <Input type="text" value={queueNm} readOnly />
          <button type="button" onClick={handleCopy} className="mu-dialog-copy">
            {copied ? "✓" : "⧉"}
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default QueueNmModal;
