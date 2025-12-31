import { useEffect, useState } from "react";
import { Modal } from "../../../components/modal";
import { Button } from "../../../components/ui";
import JsonView from "react18-json-view";
import "react18-json-view/src/style.css";

interface LogDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  data: any;
}

const LogDetailModal: React.FC<LogDetailModalProps> = ({
  isOpen,
  onClose,
  data,
}) => {
  const [jsonData, setJsonData] = useState<any>();
  useEffect(() => {
    if (data) {
      if (data && data) {
        const jsonData = JSON.parse(data);
        setJsonData(jsonData);
      }
    }
  }, [data]);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      zIndex={1001}
      title={"검색 단어"}
      footer={
        <>
          <Button label={"확인"} variant="primary" onClick={onClose} />
        </>
      }
    >
      <div className="code-area">
        <JsonView
          src={jsonData}
          collapsed={false}
          theme="atom"
          className="code-content"
        />
      </div>
    </Modal>
  );
};

export default LogDetailModal;
