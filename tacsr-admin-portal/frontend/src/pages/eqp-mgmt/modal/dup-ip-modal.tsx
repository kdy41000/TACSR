import { useEffect, useMemo } from "react";
import { Button } from "../../../components/ui";
import { Modal } from "../../../components/modal";
import { DataGrid } from "../../../components/data-grid";
import { useGridData } from "../../../hooks/data-grid";
import { ColDef } from "ag-grid-community";

interface DupIpModalProps {
  isOpen: boolean;
  onClose: () => void;
  onContinueSave: () => void;
  list: any;
}

const DupIpModal: React.FC<DupIpModalProps> = ({
  isOpen,
  onClose,
  onContinueSave,
  list,
}) => {
  const {
    isLoading,
    resetGrid,
    rowData,
    setRowData,
    totalCount,
    setTotalCount,
    timestamp,
  } = useGridData();

  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        field: "emsNm",
        headerName: "상위 장비명",
        sortable: false,
        filter: false,
        width: 160,
      },
      {
        field: "eqpNm",
        headerName: "장비명",
        sortable: false,
        filter: false,
        width: 280,
      },
      {
        field: "repIpAddr",
        headerName: "장비 IP",
        sortable: false,
        filter: false,
        width: 160,
      },
      {
        field: "repIpAddr1",
        headerName: "장비 IP_2",
        sortable: false,
        filter: false,
        width: 160,
      },
      {
        field: "repIpAddr2",
        headerName: "장비 IP_3",
        sortable: false,
        filter: false,
        width: 160,
      },
      {
        field: "repIpAddr3",
        headerName: "장비 IP_4",
        sortable: false,
        filter: false,
        width: 160,
      },
      {
        field: "repIpAddr4",
        headerName: "장비 IP_5",
        sortable: false,
        filter: false,
        width: 160,
      },
      {
        field: "repIpAddr5",
        headerName: "장비 IP_6",
        sortable: false,
        filter: false,
        width: 160,
      },
    ],
    []
  );

  useEffect(() => {
    if (isOpen) {
      setRowData(list);
      setTotalCount(list.length);
    }
  }, [isOpen, list, setRowData, setTotalCount]);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      zIndex={1001}
      title={"IP충돌 장비 리스트"}
      width={800}
      height={700}
      footer={
        <>
          <Button label={"닫기"} onClick={onClose} />
          <Button
            label={"계속저장"}
            variant={"primary"}
            onClick={onContinueSave}
          />
        </>
      }
    >
      <div className="mu-dialog-content">
        <DataGrid
          totalCount={totalCount}
          timestamp={timestamp}
          columnDefs={columnDefs}
          rowData={rowData}
          resetGrid={resetGrid}
          isLoading={isLoading}
        />
      </div>
    </Modal>
  );
};

export default DupIpModal;
