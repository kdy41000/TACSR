import { useEffect, useState } from "react";
import { Modal } from "../../../components/modal";
import { Button, Form, Input } from "../../../components/ui";

interface CodeGroupCreateModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreate: (payload: any) => void;
}

const CodeGroupCreateModal: React.FC<CodeGroupCreateModalProps> = ({
  isOpen,
  onClose,
  onCreate,
}) => {
  const [grpNm, setGrpNm] = useState<string>("");
  const [grpDesc, setGrpDesc] = useState<string>("");

  useEffect(() => {
    if (isOpen) {
      setGrpNm("");
      setGrpDesc("");
    }
  }, [isOpen]);

  const handleCreate = async () => {
    onCreate({ grpNm: grpNm, grpDesc: grpDesc });
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      zIndex={1000}
      title={"코드그룹 등록"}
      footer={
        <>
          <Button label={"취소"} onClick={onClose} />
          <Button label={"확인"} variant={"primary"} onClick={handleCreate} />
        </>
      }
    >
      <Form onSubmit={handleCreate}>
        <table className="mu-formbox">
          <thead>
            <tr>
              <th>코드그룹</th>
              <td>
                <Input
                  type="text"
                  value={grpNm}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    setGrpNm(e.target.value)
                  }
                />
              </td>
            </tr>
            <tr>
              <th>코드그룹 설명</th>
              <td>
                <Input
                  type="text"
                  value={grpDesc}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    setGrpDesc(e.target.value)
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

export default CodeGroupCreateModal;
