import { FC, useState, useEffect } from "react";
import { Button } from "../ui";
import { useModal } from "../../hooks/modal";
import Modal from "./modal";
import { $axios } from "../../api";
import { useLoadingStore } from "../../store";
import { downloadExcel } from "../../utils";
import { useGridData } from "../../hooks/data-grid";
import { DataGrid } from "../data-grid";
import { DataGridColDef } from "../../types";

interface BulkExcelProps {
  uploadUrl: string; // 업로드 API
  downloadUrl: string; // 샘플 다운로드 API
  columns: DataGridColDef[];
  onBulkComplete?: () => void;
  onBulkClose?: () => void;
}

const BulkExcel: FC<BulkExcelProps> = ({
  uploadUrl,
  downloadUrl,
  columns,
  onBulkComplete,
  onBulkClose,
}) => {
  const excelModal = useModal();
  const bulkModal = useModal();
  const { setLoading } = useLoadingStore();
  const [uploadExcel, setUploadExcel] = useState<any>(null);
  const [excelModalMessage, setExcelModalMessage] = useState<string>("");
  const [bulkInsertCount, setBulkInsertCount] = useState<number>();
  const [bulkDuplicateCount, setBulkDuplicateCount] = useState<number>();
  const {
    isLoading,
    resetGrid,
    rowData,
    setRowData,
    totalCount,
    setTotalCount,
    timestamp,
    setTimestamp,
    handleSelectionChange,
  } = useGridData({
    initialPagination: null,
  });

  useEffect(() => {
    excelModal.open();
  }, []);

  const handleBulkExcelDownload = () => {
    downloadExcel(downloadUrl, {}, setLoading)
      .then(() => console.log("다운로드 완료"))
      .catch(() => console.log("다운로드 실패"));
  };

  const handleBulkExcelUpload = async () => {
    if (!uploadExcel) {
      setExcelModalMessage("엑셀 파일을 선택해주세요.");
      return;
    }

    const formData = new FormData();
    formData.append("uploadExcel", uploadExcel);

    try {
      const response = await $axios.post(uploadUrl, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      if (response.data?.success) {
        setExcelModalMessage("업로드 성공");

        setRowData(response.data.result.grid.items);
        setTotalCount(response.data.result.grid.totalCount);
        setTimestamp(response.data.result.grid.timestamp);
        setBulkInsertCount(response.data.result.insertCount || 0);
        setBulkDuplicateCount(response.data.result.duplicateCount || 0);
        if (onBulkComplete) onBulkComplete();
        bulkModal.open();
      } else {
        setExcelModalMessage(response.data?.message || "업로드 실패");
      }
    } catch (error) {
      console.error(error);
      setExcelModalMessage("업로드 중 오류 발생");
    }
  };

  return (
    <>
      <Modal
        isOpen={excelModal.isOpen}
        onClose={() => {
          excelModal.close();
          if (onBulkClose) onBulkClose();
        }}
        zIndex={1000}
        title={"일괄추가"}
        footer={
          <>
            <Button label={"등록"} onClick={handleBulkExcelUpload} />
            <Button
              label={"닫기"}
              onClick={() => {
                excelModal.close();
                if (onBulkClose) onBulkClose();
              }}
            />
          </>
        }
      >
        <div>
          <div>
            <label>가져오기</label>
            <input
              id="bulk_file"
              type="file"
              accept=".xls,.xlsx"
              onChange={(e: any) => {
                if (e.target.files !== null) setUploadExcel(e.target.files[0]);
              }}
            />
            <a
              id="downloadSampleFile"
              href="#"
              onClick={(e) => {
                e.preventDefault();
                handleBulkExcelDownload();
              }}
              type="media_type"
            >
              샘플다운
            </a>
          </div>
          {excelModalMessage && <p>{excelModalMessage}</p>}
        </div>
      </Modal>

      <Modal
        isOpen={bulkModal.isOpen}
        onClose={() => {
          bulkModal.close();
          if (onBulkClose) onBulkClose();
        }}
        zIndex={1001}
        title={"일괄등록"}
        width={1400}
        footer={
          <>
            <Button
              label={"확인"}
              onClick={() => {
                bulkModal.close();
                if (onBulkClose) onBulkClose();
              }}
            />
          </>
        }
      >
        <DataGrid
          totalCount={totalCount}
          insertCount={bulkInsertCount}
          duplicateCount={bulkDuplicateCount}
          timestamp={timestamp}
          columnDefs={columns}
          rowData={rowData}
          resetGrid={resetGrid}
          isLoading={isLoading}
          // onServerSortChanged={handleServerSortChanged}
          onRowClick={(row) => console.log("Row clicked:", row)}
          onSelectionChange={handleSelectionChange}
        />
      </Modal>
    </>
  );
};

export default BulkExcel;
