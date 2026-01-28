import React, { useMemo } from "react";
import {
  SearchWrapper,
  DateRangePicker,
  Button,
  Selectbox,
} from "../../components/ui";
import { DataGrid } from "../../components/data-grid";
import { emsExpStatOptions } from "../../constants/constants";
import { DataGridColDef, SelectboxOption } from "../../types";
import { useTangoHistory } from "./hook/use-tango-history";
import { getEmsExpStatCds } from "../../utils";

const TangoHistory: React.FC = () => {
  const {
    codeStore,
    dateRange,
    setDateRange,
    searchEmsExpStatCd,
    setSearchEmsExpStatCd,
    searchDomainCd,
    setSearchDomainCd,
    isLoading,
    resetGrid,
    rowData,
    totalCount,
    timestamp,
    handleSelectionChange,
    handleServerSortChanged,
    handleDataExcelDownload,
    handleSearch,
  } = useTangoHistory();
  const SUCCESS_CODES = useMemo(() => new Set(getEmsExpStatCds("Y")), []);
  const FAIL_CODES = useMemo(() => new Set(getEmsExpStatCds("N")), []);
  const columnDefs: DataGridColDef[] = useMemo(
    () => [
      {
        field: "emsExpStatNm",
        headerName: "EMS전송상태",
        sortable: true,
        filter: false,
        width: 160,
        cellClass: (params) => {
          const statCdStr = String(params.data?.emsExpStatCd ?? "");
          if (SUCCESS_CODES.has(statCdStr)) return "color-positive";
          if (FAIL_CODES.has(statCdStr)) return "color-negative";
          return "";
        },
      },
      {
        field: "dmnDivNm",
        headerName: "도메인",
        sortable: true,
        filter: true,
        cellStyle: { textAlign: "center" },
      },
      {
        field: "workId",
        headerName: "작업번호",
        sortable: true,
        filter: true,
        cellStyle: { textAlign: "left" },
      },
      {
        field: "workNm",
        headerName: "작업명",
        sortable: true,
        filter: true,
        cellStyle: { textAlign: "left" },
      },
      {
        field: "workRegrtId",
        headerName: "최초작업등록자",
        sortable: true,
        filter: true,
        cellStyle: { textAlign: "left" },
      },
      {
        field: "tangoLastChgDate",
        headerName: "TANGO 최종작업수정시간",
        sortable: true,
        filter: true,
        cellStyle: { textAlign: "left" },
      },
      {
        field: "workEvntDtm",
        headerName: "TACS수집시간",
        sortable: true,
        filter: true,
        cellStyle: { textAlign: "left" },
      },
      {
        field: "workStaDate",
        headerName: "작업시작시간",
        sortable: true,
        filter: true,
        cellStyle: { textAlign: "left" },
      },
      {
        field: "workEndDate",
        headerName: "작업종료시간",
        sortable: true,
        filter: true,
        cellStyle: { textAlign: "left" },
      },
    ],
    [],
  );

  return (
    <>
      <SearchWrapper>
        <div className="mu-search-group">
          <div className="mu-search-row">
            <DateRangePicker
              label={"TANGO 승인시간"}
              labelClass="mu-search-label w130"
              tooltip={[
                "TANGO 승인시간: 작업등록 후 TANGO 승인시간(MAX) / WM API호출 파라미터",
                "종료시간: 포함안됨",
              ]}
              startDate={dateRange.startDate}
              endDate={dateRange.endDate}
              onChange={({ startDate, endDate }) => {
                setDateRange({ startDate, endDate });
              }}
            />
          </div>
          <div className="mu-search-row">
            <Selectbox
              label={"EMS 전송상태"}
              labelClass="mu-search-label w130"
              className="mu-search-item"
              optionAll
              options={emsExpStatOptions}
              value={searchEmsExpStatCd}
              onOptionSelect={(e: SelectboxOption) =>
                setSearchEmsExpStatCd(e.value)
              }
            />
            <Selectbox
              label={"도메인"}
              labelClass="mu-search-label"
              className="mu-search-item"
              autoWidth
              optionAll
              options={codeStore.codes["DMN_DIV_CD"]}
              value={searchDomainCd}
              onOptionSelect={(e: SelectboxOption) =>
                setSearchDomainCd(e.value)
              }
            />
          </div>
        </div>
        <div className="mu-search-btn">
          <Button
            label={"조회"}
            variant={"primary"}
            icon={"search"}
            iconPosition={"left"}
            onClick={handleSearch}
          />
          <Button
            label={"Excel 저장"}
            variant={"secondary"}
            icon={"down"}
            iconPosition={"left"}
            onClick={handleDataExcelDownload}
          />
        </div>
      </SearchWrapper>
      <DataGrid
        totalCount={totalCount}
        timestamp={timestamp}
        columnDefs={columnDefs}
        rowData={rowData}
        resetGrid={resetGrid}
        isLoading={isLoading}
        onServerSortChanged={handleServerSortChanged}
        onSelectionChange={handleSelectionChange}
        autoColumnWidth
      />
    </>
  );
};

export default TangoHistory;
