import { useEffect, useMemo } from "react";
import { Modal } from "../../../components/modal";
import { Button } from "../../../components/ui";
import { DataGrid } from "../../../components/data-grid";
import { DataGridColDef } from "../../../types";
import { useCmdScriptModal } from "../hook/use-cmd-script-modal";

interface CmdSciprtModalProps {
  isOpen: boolean;
  onClose: () => void;
  data: any;
}

const CmdSciprtModal: React.FC<CmdSciprtModalProps> = ({
  isOpen,
  onClose,
  data = {},
}) => {
  const { resetGrid, rowData, setRowData, totalCount, setTotalCount } =
    useCmdScriptModal();
  useEffect(() => {
    if (!isOpen) return;
    try {
      const objs: [] = JSON.parse(data.data);
      if (objs.length > 0) {
        setTotalCount(objs.length);
        setRowData(objs);
      }
    } catch (e) {
      console.warn("JSON parse error:", e);
    }
  }, [isOpen]);

  const columnDefs: DataGridColDef[] = useMemo(() => {
    if (!isOpen || !data?.flag) return [];
    const cmdColumns: DataGridColDef[] = [
      {
        field: "cmdExecTurn",
        headerName: "명령어 실행순서",
        sortable: false,
        filter: false,
      },
      {
        field: "cmdMtchMeansCd",
        headerName: "명령어 매칭 방식",
        sortable: false,
        filter: true,
      },
      {
        field: "cmdCtt",
        headerName: "명령어 내용",
        sortable: false,
        filter: true,
      },
    ];

    const scriptColumns: DataGridColDef[] = [
      {
        field: "scptSrno",
        headerName: "구분",
        sortable: false,
        filter: false,
      },
      {
        field: "scptNm",
        headerName: "스크립트 명",
        sortable: false,
        filter: true,
      },
      {
        field: "scptExstcYn",
        headerName: "스크립트 존재",
        sortable: false,
        filter: true,
      },
      {
        field: "scptOvrWrtYn",
        headerName: "스크립트 덮어쓰기",
        sortable: false,
        filter: true,
      },
      {
        field: "atchdPathFileNm",
        headerName: "스크립트 경로",
        sortable: false,
        filter: true,
      },
      {
        field: "atflExecPathNm",
        headerName: "스크립트 실행 위치",
        sortable: false,
        filter: true,
      },
      {
        field: "rskCmdInclYn",
        headerName: "스크립트 위험명령 포함",
        sortable: false,
        filter: true,
      },
    ];

    if (data.flag === "CMD") return [...cmdColumns];
    else return [...scriptColumns];
  }, [isOpen, data.flag]);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      zIndex={1001}
      title={"상세정보"}
      width={1300}
      height={500}
      footer={
        <>
          <Button label={"닫기"} variant="primary" onClick={onClose} />
        </>
      }
    >
      <div className="mu-dialog-content">
        <DataGrid
          totalCount={totalCount}
          columnDefs={columnDefs}
          rowData={rowData}
          resetGrid={resetGrid}
          autoColumnWidth
        />
      </div>
    </Modal>
  );
};

export default CmdSciprtModal;
