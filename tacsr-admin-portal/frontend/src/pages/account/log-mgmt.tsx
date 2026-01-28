import React, { useEffect, useMemo } from "react";
import { DataGridColDef, SelectboxOption } from "../../types";
import {
  Button,
  DateRangePicker,
  Input,
  SearchWrapper,
  Selectbox,
} from "../../components/ui";

import { DataGrid } from "../../components/data-grid";
import { useLogMgmt } from "./hook/use-log-mgmt";
import LogDetailModal from "./modal/log-detail-modal";

const LogMgmt: React.FC = () => {
  const {
    dateRange,
    setDateRange,
    searchType,
    setSearchType,
    searchValue,
    setSearchValue,
    isLoading,
    rowData,
    totalCount,
    timestamp,
    resetGrid,
    pagination,
    handleSelectionChange,
    handleServerSortChanged,
    handlePageChangeEvent,
    handlePageChange,
    handleSearch,
    logDetailModal,
    logDetailData,
    handleLogDetail,
  } = useLogMgmt();

  const columnDefs: DataGridColDef[] = useMemo(
    () => [
      {
        field: "evntDtm",
        headerName: "접속시간",
        sortable: true,
        filter: true,
        cellStyle: { textAlign: "center" },
      },
      {
        field: "orgName",
        headerName: "부서",
        sortable: true,
        filter: true,
      },
      {
        field: "userName",
        headerName: "이름",
        sortable: true,
        filter: true,
      },
      {
        field: "userId",
        headerName: "ID",
        sortable: true,
        filter: true,
      },
      {
        field: "authNm",
        headerName: "사용자 등급",
        sortable: true,
        filter: true,
      },
      {
        field: "ipAddr",
        headerName: "접속IP",
        sortable: true,
        filter: true,
      },
      {
        field: "menuName",
        headerName: "메뉴명",
        sortable: true,
        filter: true,
      },
      {
        field: "searchAct",
        headerName: "작업",
        sortable: true,
        filter: true,
        tooltip: [
          "list: 조회",
          "update: 수정",
          "insert: 등록",
          "delete: 삭제",
          "excel: 엑셀 다운로드",
          "rmApproval: RM승인",
          "reExport: 재배포",
          "-: 메뉴접근",
        ],
      },
      {
        field: "searchKeyword",
        headerName: "검색 단어",
        sortable: false,
        filter: false,
        width: 120,
        cellRenderer: (params: any) => {
          if (!params.value || params.value == null) return "-";
          return (
            <Button
              label={"보기"}
              className="mu-btn-outline"
              onClick={() => handleLogDetail(params.value)}
            />
          );
        },
      },
    ],
    [handleLogDetail]
  );

  useEffect(() => {
    handleSearch();
  }, []);

  return (
    <>
      <SearchWrapper>
        <div className="mu-search-group">
          <div className="mu-search-row">
            <DateRangePicker
              label={"기간"}
              labelClass="mu-search-label"
              tooltip={"종료시간: 포함안됨"}
              startDate={dateRange.startDate}
              endDate={dateRange.endDate}
              onChange={({ startDate, endDate }) => {
                setDateRange({ startDate, endDate });
              }}
            />
            <div className="mu-search-set">
              <Selectbox
                label={"조회옵션"}
                labelClass="mu-search-label"
                options={[
                  { label: "사용자 ID", value: "id" },
                  { label: "사용자 이름", value: "name" },
                  { label: "접속 IP", value: "ip" },
                  { label: "메뉴명", value: "menu" },
                  { label: "작업", value: "searchAct" },
                ]}
                value={searchType}
                onOptionSelect={(e: SelectboxOption) => setSearchType(e.value)}
              />
              <Input
                className="mu-search-item"
                type={"text"}
                value={searchValue}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  setSearchValue(e.target.value)
                }
                onKeyDown={(e: React.KeyboardEvent) => {
                  if (e.key === "Enter") handleSearch();
                }}
              />
            </div>
          </div>
        </div>
        <div className="mu-search-btn">
          <Button
            label={"조회"}
            variant={"primary"}
            icon={"search"}
            onClick={handleSearch}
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
        onRowClick={(row) => console.log("Row clicked:", row)}
        onSelectionChange={handleSelectionChange}
        pagination={pagination}
        setPagination={handlePageChange}
        onPageChange={handlePageChangeEvent}
        autoColumnWidth
      />
      <LogDetailModal
        isOpen={logDetailModal.isOpen}
        onClose={logDetailModal.close}
        data={logDetailData}
      />
    </>
  );
};

export default LogMgmt;
