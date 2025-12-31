import { useEffect, useState } from "react";
import { Modal } from "../../../components/modal";
import { Button, Form, Input } from "../../../components/ui";
import { useModal } from "../../../hooks/modal";

interface CdIdModifyModalProps {
  isOpen: boolean;
  onClose: () => void;
  onModify: (payload: any) => void;
  data: any;
}

const CdIdModifyModal: React.FC<CdIdModifyModalProps> = ({
  isOpen,
  onClose,
  onModify,
  data = {},
}) => {
  const { alert } = useModal();
  const [cdId, setCdId] = useState<string>("");

  useEffect(() => {
    if (data.cdId) {
      setCdId(data.cdId);
    }
  }, [data]);

  const handleModify = async () => {
    if (!cdId) {
      alert("코드ID를 입력해 주세요.");
      return;
    }
    onModify({ cdGrpId: data.cdGrpId, orgCdId: data.cdId, cdId: cdId });
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      zIndex={1000}
      title={"코드ID 수정"}
      footer={
        <>
          <Button label={"닫기"} onClick={onClose} />
          <Button label={"저장"} variant={"primary"} onClick={handleModify} />
        </>
      }
    >
      <Form onSubmit={handleModify}>
        <table className="mu-formbox">
          <thead>
            <tr>
              <th>코드ID</th>
              <td>
                <Input
                  type="text"
                  value={cdId}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    setCdId(e.target.value)
                  }
                />
              </td>
            </tr>
          </thead>
        </table>
      </Form>
    </Modal>
  );
};

export default CdIdModifyModal;
