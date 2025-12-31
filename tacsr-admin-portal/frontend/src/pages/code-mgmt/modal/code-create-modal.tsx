import { useEffect, useState } from "react";
import { Modal } from "../../../components/modal";
import { Button, Form, Input, Selectbox } from "../../../components/ui";
import { SelectboxOption } from "../../../types";

interface CodeCreateModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreate: (payload: any) => void;
  codeStore: any;
}

const CodeCreateModal: React.FC<CodeCreateModalProps> = ({
  isOpen,
  onClose,
  onCreate,
  codeStore,
}) => {
  const [cdGrpId, setCdGrpId] = useState<string | null>("");
  const [cdId, setCdId] = useState<string>("");
  const [cdValue, setCdValue] = useState<string>("");
  const [cdDesc, setCdDesc] = useState<string>("");

  useEffect(() => {
    if (!isOpen) {
      setCdGrpId("");
      setCdId("");
      setCdValue("");
      setCdDesc("");
    }
  }, [isOpen]);

  const handleCreate = async () => {
    onCreate({ cdGrpId, cdId, cdValue, cdDesc });
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      width={620}
      zIndex={1000}
      title={"코드 등록"}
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
                <Selectbox
                  className="mu-search-item"
                  widthClass="w240"
                  optionNone
                  options={codeStore.codeGroups}
                  value={cdGrpId}
                  autoWidth
                  onOptionSelect={(e: SelectboxOption) => setCdGrpId(e.value)}
                />
              </td>
            </tr>
            <tr>
              <th>코드 ID</th>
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
            <tr>
              <th>코드명</th>
              <td>
                <Input
                  type="text"
                  value={cdValue}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    setCdValue(e.target.value)
                  }
                />
              </td>
            </tr>
            <tr>
              <th>코드 설명</th>
              <td>
                <Input
                  type="text"
                  value={cdDesc}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    setCdDesc(e.target.value)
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

export default CodeCreateModal;
