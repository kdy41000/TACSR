import { Modal } from "../../../components/modal";
import { Button, Form, Textarea } from "../../../components/ui";
import { ApikeyInfo } from "../types/apikey-info";

interface ApiKeyModalProps {
  isOpen: boolean;
  onClose: () => void;
  apiKeyInfo: ApikeyInfo[];
}

const ApiKeyModal: React.FC<ApiKeyModalProps> = ({
  isOpen,
  onClose,
  apiKeyInfo = [],
}) => {
  console.log("apiKeyInfo=>", apiKeyInfo);
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      zIndex={1000}
      width={1500}
      title={"API키"}
      bodyStyle={{
        maxHeight: "calc(100vh - 200px)",
        overflowY: "auto",
      }}
      footer={
        <>
          <Button label={"닫기"} onClick={onClose} />
        </>
      }
    >
      <div className="mu-dialog-content">
        <Form>
          <table className="mu-formbox">
            <colgroup>
              <col style={{ width: "10%" }} />
              <col style={{ width: "40%" }} />
              <col style={{ width: "15%" }} />
              <col style={{ width: "15%" }} />
              <col style={{ width: "10%" }} />
              <col style={{ width: "10%" }} />
              <col style={{ width: "10%" }} />
              <col style={{ width: "10%" }} />
            </colgroup>
            <thead>
              {apiKeyInfo.length > 0 ? (
                apiKeyInfo.map((item, idx) => (
                  <tr key={idx}>
                    <th>API키</th>
                    <td>
                      <Textarea value={item.apiKey || ""} readOnly />
                    </td>
                    <th>TTL 만료일</th>
                    <td>
                      <span>{item.ttlExpDtm || "-"}</span>
                    </td>
                    <th>활성상태</th>
                    <td>
                      <span>{item.activeYn || "-"}</span>
                    </td>
                    <th>삭제상태</th>
                    <td>
                      <span>{item.delYn || "-"}</span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={4}
                    style={{ textAlign: "center", padding: "20px" }}
                  >
                    API KEY 정보가 없습니다.
                  </td>
                </tr>
              )}
            </thead>
          </table>
        </Form>
      </div>
    </Modal>
  );
};

export default ApiKeyModal;
