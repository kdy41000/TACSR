import React, { useMemo } from "react";
import {
  SearchWrapper,
  DateRangePicker,
  Button,
  Selectbox,
  Input,
} from "../../components/ui";
import { emsExpStatOptions, workDateType } from "../../constants/constants";
import { DataGridColDef, SelectboxOption } from "../../types";
import { DataGrid } from "../../components/data-grid";
import EqpInfoModal from "./modal/eqp-info-modal";
import CmdSciprtModal from "./modal/cmd-script-modal";
import { useTacsHistory } from "./hook/use-tacs-history";
import { getEmsExpStatCds } from "../../utils";

const TacsStatistic: React.FC = () => {
  const {
    domainOptions,
    searchDateType,
    setSearchDateType,
    dateRange,
    setDateRange,
    searchEmsExpStatCd,
    setSearchEmsExpStatCd,
    searchDomainCd,
    setSearchDomainCd,
    searchWorkId,
    setSearchWorkId,
    searchWorkNm,
    setSearchWorkNm,
    eqpInfo,
    cmdScriptInfo,
    eqpInfoModal,
    cmdScriptModal,
    isLoading,
    resetGrid,
    rowData,
    totalCount,
    timestamp,
    pagination,
    handleSelectionChange,
    handlePageChange,
    handleSearch,
    handleServerSortChanged,
    handlePageChangeEvent,
    handleRowClick,
    handleDataExcelDownload,
    handleCmdScript,
  } = useTacsHistory();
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
      },
      {
        field: "workTypNm",
        headerName: "작업유형",
        sortable: true,
        filter: true,
      },
      {
        field: "workNm",
        headerName: "작업명",
        sortable: true,
        filter: true,
      },
      {
        field: "workProgStatNm",
        headerName: "작업상태",
        sortable: true,
        filter: true,
      },
      {
        field: "deleteYn",
        headerName: "삭제여부",
        sortable: true,
        filter: true,
        cellClass: (params) =>
          params.value === "Y" ? "color-positive" : "color-negative",
      },
      {
        field: "tangoLastChgDateUi",
        headerName: "TANGO 최종작업수정시간",
        sortable: true,
        filter: true,
      },
      {
        field: "workEvntDtmUi",
        headerName: "TACS수집시간",
        sortable: true,
        filter: true,
      },
      {
        field: "workStaDateUi",
        headerName: "작업시작시간",
        sortable: true,
        filter: true,
      },
      {
        field: "workEndDateUi",
        headerName: "작업종료시간",
        sortable: true,
        filter: true,
      },
    ],
    []
  );

  return (
    <>
      <SearchWrapper>
        <div className="mu-search-group">
          <div className="mu-search-row">
            <div className="mu-search-set">
              <Selectbox
                label={"기간"}
                labelClass="mu-search-label w90"
                className="mu-search-item"
                tooltip={[
                  "TACS수집시간: TACS에서 TANGO의 명령어정보 api호출 후 응답받은 시간",
                  "작업시작시간: 작업등록시 작업시간",
                  "종료시간: 포함안됨",
                ]}
                options={workDateType}
                value={searchDateType}
                onOptionSelect={(e: SelectboxOption) =>
                  setSearchDateType(e.value)
                }
              />
              <DateRangePicker
                startDate={dateRange.startDate}
                endDate={dateRange.endDate}
                onChange={({ startDate, endDate }) => {
                  setDateRange({ startDate, endDate });
                }}
              />
            </div>
          </div>
          <div className="mu-search-row">
            <Selectbox
              label={"EMS 전송상태"}
              labelClass="mu-search-label w90"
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
              options={domainOptions}
              value={searchDomainCd}
              onOptionSelect={(e: SelectboxOption) =>
                setSearchDomainCd(e.value)
              }
            />
            <Input
              type="text"
              placeholder="입력해주세요."
              label="작업번호"
              labelClass="mu-search-label"
              className="mu-search-item"
              value={searchWorkId}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setSearchWorkId(e.target.value)
              }
              onKeyDown={(e: React.KeyboardEvent) => {
                if (e.key === "Enter") handleSearch();
              }}
            />
            <Input
              type="text"
              placeholder="입력해주세요."
              label="작업명"
              labelClass="mu-search-label"
              className="mu-search-item"
              value={searchWorkNm}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setSearchWorkNm(e.target.value)
              }
              onKeyDown={(e: React.KeyboardEvent) => {
                if (e.key === "Enter") handleSearch();
              }}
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
        onRowClick={handleRowClick}
        onSelectionChange={handleSelectionChange}
        pagination={pagination}
        setPagination={handlePageChange}
        onPageChange={handlePageChangeEvent}
        autoColumnWidth
      />
      <EqpInfoModal
        isOpen={eqpInfoModal.isOpen}
        onClose={eqpInfoModal.close}
        onCmdScript={handleCmdScript}
        data={eqpInfo}
      />
      <CmdSciprtModal
        isOpen={cmdScriptModal.isOpen}
        onClose={cmdScriptModal.close}
        data={cmdScriptInfo}
      />
    </>
  );
};

export default TacsStatistic;
