import { useEffect, useState } from "react";
import { Modal } from "../../../components/modal";
import { Button, Form, Input, Selectbox } from "../../../components/ui";
import { SelectboxOption } from "../../../types";
import { useCommonStore } from "../../../store";

interface AuthModifyModalProps {
  isOpen: boolean;
  onClose: () => void;
  onModify: (payload: any) => void;
  data: any;
}

const AuthModifyModal: React.FC<AuthModifyModalProps> = ({
  isOpen,
  onClose,
  onModify,
  data = {},
}) => {
  const codeStore = useCommonStore();
  const [tacsAuth, setTacsAuth] = useState<string | null>("");

  useEffect(() => {
    if (data.tacsAuth) {
      setTacsAuth(data.tacsAuth);
    }
  }, [data]);

  const handleModify = async () => {
    onModify({ userId: data.userId, tacsAuth: tacsAuth });
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      zIndex={1000}
      title={"계정 수정"}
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
              <th>사용자 ID</th>
              <td>
                <Input type="text" value={data.userId} readOnly />
              </td>
            </tr>
            <tr>
              <th>사용자명</th>
              <td>
                <Input type="text" value={data.userName} readOnly />
              </td>
            </tr>
            <tr>
              <th>팀명</th>
              <td>
                <Input type="text" value={data.orgName} readOnly />
              </td>
            </tr>
            <tr>
              <th>권한</th>
              <td>
                <Selectbox
                  options={codeStore.codes["ROLL_ID"] ?? []}
                  value={tacsAuth}
                  onOptionSelect={(e: SelectboxOption) => setTacsAuth(e.value)}
                />
              </td>
            </tr>
          </thead>
        </table>
      </Form>
    </Modal>
  );
};

export default AuthModifyModal;
