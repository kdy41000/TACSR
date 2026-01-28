import { useEffect, useMemo } from "react";
import { Modal } from "../../../components/modal";
import { Button, Form, Tooltip } from "../../../components/ui";
import { DataGrid } from "../../../components/data-grid";
import { DataGridColDef } from "../../../types";
import { useEqpInfoModal } from "../hook/use-eqp-info-modal";

interface EqpInfoModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCmdScript: (flag: string, payload: string) => void;
  data: any;
}

const EqpInfoModal: React.FC<EqpInfoModalProps> = ({
  isOpen,
  onClose,
  onCmdScript,
  data = {},
}) => {
  const {
    isLoading,
    resetGrid,
    rowData,
    totalCount,
    timestamp,
    sorting,
    handleSelectionChange,
    fetchData,
    handleServerSortChanged,
    handleReExport,
  } = useEqpInfoModal(data);
  useEffect(() => {
    if (!isOpen) return;
    fetchData();
  }, [isOpen, sorting]);

  const columnDefs: DataGridColDef[] = useMemo(
    () => [
      {
        field: "expSuccYn",
        headerName: "전송 결과",
        sortable: true,
        filter: true,
        cellStyle: { textAlign: "center" },
        cellClass: (params) =>
          params.value === "Y" ? "color-positive" : "color-negative",
      },
      {
        field: "expDtm",
        headerName: "EMS전송시간",
        sortable: true,
        filter: true,
        width: 180,
        tooltip: ["EMS전송시간: TACS가 EMS에 작업정보API Response 완료한 시간"],
        cellStyle: { textAlign: "center" },
      },
      {
        field: "reExport",
        headerName: "재전송",
        sortable: false,
        filter: false,
        width: 110,
        cellRenderer: (params: any) => (
          <Button
            label={"재전송"}
            className="mu-btn-outline mu-btn-negative"
            onClick={() => handleReExport(params.data)}
          />
        ),
      },
      {
        field: "emsNm",
        headerName: "EMS 명",
        sortable: true,
        filter: true,
        cellStyle: { textAlign: "center" },
      },
      {
        field: "emsIp",
        headerName: "EMS IP",
        sortable: true,
        filter: true,
        cellStyle: { textAlign: "center" },
      },
      {
        field: "eqpId",
        headerName: "EQP ID",
        sortable: true,
        filter: true,
        cellStyle: { textAlign: "center" },
      },
      {
        field: "eqpNm",
        headerName: "장비명",
        sortable: true,
        filter: true,
        cellStyle: { textAlign: "center" },
      },
      {
        field: "svrIp",
        headerName: "장비 IP",
        sortable: true,
        filter: true,
        cellStyle: { textAlign: "center" },
      },
      {
        field: "enbId",
        headerName: "ENB ID",
        sortable: true,
        filter: true,
        cellStyle: { textAlign: "center" },
      },
      {
        field: "vendorNm",
        headerName: "벤더명",
        sortable: true,
        filter: true,
        cellStyle: { textAlign: "center" },
      },
      {
        field: "cmdWorkTypNm",
        headerName: "명령어 작업 유형",
        sortable: true,
        filter: true,
        cellStyle: { textAlign: "center" },
      },
      {
        field: "cmdTypNm",
        headerName: "명령어 유형",
        sortable: true,
        filter: true,
        cellStyle: { textAlign: "center" },
      },
      {
        field: "cmdInfo",
        headerName: "명령어 정보",
        sortable: false,
        filter: false,
        width: 120,
        cellRenderer: (params: any) => {
          return params.value != null && params.value !== "" ? (
            <Button
              label={"보기"}
              className="mu-btn-outline"
              onClick={() => onCmdScript("CMD", params.value)}
            />
          ) : (
            "-"
          );
        },
      },
      {
        field: "scriptInfo",
        headerName: "스크립트 정보",
        sortable: false,
        filter: false,
        width: 120,
        cellRenderer: (params: any) => {
          return params.value != null && params.value !== "" ? (
            <Button
              label={"보기"}
              className="mu-btn-outline"
              onClick={() => onCmdScript("SCIPRT", params.value)}
            />
          ) : (
            "-"
          );
        },
      },
      {
        field: "expValidYn",
        headerName: "전송 가능 여부",
        sortable: true,
        filter: true,
        cellStyle: { textAlign: "center" },
        cellClass: (params) =>
          params.value === "Y" ? "color-positive" : "color-negative",
      },
      {
        field: "expEmsNm",
        headerName: "전송 EMS명",
        sortable: true,
        filter: true,
        cellStyle: { textAlign: "center" },
      },
    ],
    [onCmdScript, handleReExport]
  );

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      zIndex={1000}
      title={"상세정보"}
      width={1500}
      height={800}
      footer={
        <>
          <Button label={"확인"} variant="primary" onClick={onClose} />
        </>
      }
    >
      <div className="mu-dialog-content">
        <Form>
          <table className="mu-formbox">
            <thead>
              <tr>
                <th>도메인</th>
                <td>
                  <span>{data.dmnDivNm}</span>
                </td>
                <th>전송상태</th>
                <td>
                  <span>{data.emsExpStatNm}</span>
                </td>
              </tr>
              <tr>
                <th>작업번호</th>
                <td>
                  <span>{data.workId}</span>
                </td>
                <th>작업 유형</th>
                <td>
                  <span>{data.workTypNm}</span>
                </td>
              </tr>
              <tr>
                <th>작업명</th>
                <td colSpan={3}>
                  <span>{data.workNm}</span>
                </td>
              </tr>
              <tr>
                <th>작업상태</th>
                <td>
                  <span>{data.workProgStatNm}</span>
                </td>
                <th>TANGO 최종작업수정시간</th>
                <td>
                  <span>{data.tangoLastChgDateUi}</span>
                </td>
              </tr>
              <tr>
                <th>작업시작시간</th>
                <td>
                  <span>{data.workStaDateUi}</span>
                </td>
                <th>작업종료시간</th>
                <td>
                  <span>{data.workEndDateUi}</span>
                </td>
              </tr>
              <tr>
                <th>명령어 작업 유형</th>
                <td>
                  <span>{data.cmdWorkTypNm}</span>
                </td>
                <th>위험 명령어 포함 여부</th>
                <td>
                  <span>{data.rskCmdInclYn}</span>
                </td>
              </tr>
              <tr>
                <th>매칭방식</th>
                <td>
                  <span>{data.cmdCtrlTypNm}</span>
                </td>
                <th>
                  TACS 수집시간
                  <Tooltip
                    contents={
                      "TACS수집시간: TACS에서 TANGO의 명령어정보 api호출 후 응답받은 시간"
                    }
                  />
                </th>
                <td>
                  <span>{data.workEvntDtmUi}</span>
                </td>
              </tr>
            </thead>
          </table>
        </Form>
        <DataGrid
          totalCount={totalCount}
          timestamp={timestamp}
          columnDefs={columnDefs}
          rowData={rowData}
          resetGrid={resetGrid}
          isLoading={isLoading}
          onServerSortChanged={handleServerSortChanged}
          onRowClick={(row) => console.log("Row clicked:", row)}
          onSelectionChange={handleSelectionChange}
          autoColumnWidth
        />
      </div>
    </Modal>
  );
};

export default EqpInfoModal;
