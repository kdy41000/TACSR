import { useEffect, useState } from "react";
import { Modal } from "../../../components/modal";
import { Button, Form, Input } from "../../../components/ui";

interface CodeGroupModifyModalProps {
  isOpen: boolean;
  onClose: () => void;
  onModify: (payload: any) => void;
  data: any;
}

const CodeGroupModifyModal: React.FC<CodeGroupModifyModalProps> = ({
  isOpen,
  onClose,
  onModify,
  data = {},
}) => {
  const [grpNm, setGrpNm] = useState<string>("");
  const [grpDesc, setGrpDesc] = useState<string>("");

  useEffect(() => {
    if (data.grpNm) {
      setGrpNm(data.grpNm);
    }
    if (data.grpDesc) {
      setGrpDesc(data.grpDesc);
    }
  }, [data]);

  const handleModify = async () => {
    onModify({ cdGrpId: data.cdGrpId, grpNm: grpNm, grpDesc: grpDesc });
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      zIndex={1000}
      title={"코드그룹 수정"}
      footer={
        <>
          <Button label={"취소"} onClick={onClose} />
          <Button label={"확인"} variant={"primary"} onClick={handleModify} />
        </>
      }
    >
      <Form onSubmit={handleModify}>
        <table className="mu-formbox">
          <thead>
            <tr>
              <th>코드그룹</th>
              <td>
                <Input type="text" value={data.grpNm} readOnly />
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

export default CodeGroupModifyModal;
