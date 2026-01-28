import React, { useMemo } from "react";
import {
  SearchWrapper,
  DateRangePicker,
  Button,
  Selectbox,
  Input,
} from "../../components/ui";

import { useAuditLog } from "./hook/use-audit-log";
import {
  DataGridColDef,
  PaginationState,
  SelectboxOption,
  SortModelItem,
} from "../../types";
import { DataGrid } from "../../components/data-grid";
import AuditLogDetailModal from "./modal/audit-log-detail-modal";
import { auditDateType } from "../../constants/constants";

const AuditLog: React.FC = () => {
  const {
    searchDateType,
    setSearchDateType,
    dateRange,
    setDateRange,
    optionEventType,
    optionDomainType,
    optionEmsType,
    eventType,
    setEventType,
    domainType,
    setDomainType,
    emsType,
    setEmsType,
    emsOrEquipIp,
    setEmsOrEquipIp,
    workUserId,
    setWorkUserId,
    workId,
    setWorkId,
    auditLogDetailData,
    isLoading,
    rowData,
    totalCount,
    timestamp,
    resetGrid,
    pagination,
    sorting,
    handleSelectionChange,
    fetchData,
    handleSearch,
    handleDataExcelDownload,
    handleSortChange,
    handlePageChange,
    handleRowClick,
    auditLogDetailModal,
  } = useAuditLog();

  const columnDefs: DataGridColDef[] = useMemo(
    () => [
      {
        field: "evntDtm",
        headerName: "TACS 수신시간",
        sortable: true,
        filter: true,
      },
      {
        field: "rtAprvWorkStaDtm",
        headerName: "원천 이벤트시간",
        sortable: true,
        filter: true,
      },
      {
        field: "evntTypValue",
        headerName: "감사구분",
        sortable: true,
        filter: true,
      },
      {
        field: "lnkgDmnDivValue",
        headerName: "도메인",
        sortable: true,
        filter: true,
      },
      {
        field: "workId",
        headerName: "작업번호",
        sortable: true,
        filter: true,
      },
      {
        field: "lnkgTypValue",
        headerName: "EMS구분",
        sortable: true,
        filter: true,
      },
      {
        field: "lnkgEqpNm",
        headerName: "EMS 명",
        sortable: true,
        filter: true,
      },
      {
        field: "lnkgEqpIp",
        headerName: "EMS IP",
        sortable: true,
        filter: true,
      },
      {
        field: "eqpNm",
        headerName: "장비명",
        sortable: true,
        filter: true,
      },
      {
        field: "eqpIp",
        headerName: "장비IP",
        sortable: true,
        filter: true,
      },
      {
        field: "workUserId",
        headerName: "작업자ID",
        sortable: true,
        filter: true,
      },
      {
        field: "cmdCtt",
        headerName: "명령어내용",
        sortable: true,
        filter: true,
      },
      {
        field: "rmUnqId",
        headerName: "RM식별ID",
        sortable: true,
        filter: true,
      },
    ],
    [],
  );

  const handleServerSortChanged = async (sortModel: SortModelItem[]) => {
    handleSortChange(sortModel);
    await fetchData(sortModel, pagination);
  };

  const handlePageChangeEvent = async (page: PaginationState) => {
    handlePageChange(page);
    await fetchData(sorting, page);
  };

  return (
    <>
      <SearchWrapper>
        <div className="mu-search-group">
          <div className="mu-search-row">
            <div className="mu-search-set">
              <Selectbox
                label={"기간"}
                labelClass="mu-search-label w70"
                className="mu-search-item"
                tooltip={"종료시간: 포함안됨"}
                options={auditDateType}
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
            <Selectbox
              label={"도메인"}
              labelClass="mu-search-label"
              className="mu-search-item"
              optionAll
              options={optionDomainType}
              value={domainType}
              onOptionSelect={(e: SelectboxOption) => setDomainType(e.value)}
              widthClass={"w150"}
            />
          </div>
          <div className="mu-search-row">
            <Selectbox
              label={"감사 구분"}
              labelClass="mu-search-label"
              className="mu-search-item"
              optionAll
              options={optionEventType}
              value={eventType}
              onOptionSelect={(e: SelectboxOption) => setEventType(e.value)}
              widthClass={"w250"}
              // autoWidth
            />
            <Selectbox
              label={"EMS 구분"}
              labelClass="mu-search-label w90"
              className="mu-search-item"
              optionAll
              options={optionEmsType}
              value={emsType}
              onOptionSelect={(e: SelectboxOption) => setEmsType(e.value)}
              widthClass={"w200"}
            />
            <Input
              type="text"
              value={emsOrEquipIp}
              placeholder="입력해주세요."
              label="EMS IP/장비 IP"
              labelClass="mu-search-label"
              className="mu-search-item w270"
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setEmsOrEquipIp(e.target.value)
              }
              onKeyDown={(e: React.KeyboardEvent) => {
                if (e.key === "Enter") handleSearch();
              }}
            />
            <Input
              type="text"
              value={workUserId}
              placeholder="입력해주세요."
              label="작업자 ID"
              labelClass="mu-search-label"
              className="mu-search-item w250"
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setWorkUserId(e.target.value)
              }
              onKeyDown={(e: React.KeyboardEvent) => {
                if (e.key === "Enter") handleSearch();
              }}
            />
            <Input
              type="text"
              value={workId}
              placeholder="입력해주세요."
              label="작업번호"
              labelClass="mu-search-label"
              className="mu-search-item w250"
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setWorkId(e.target.value)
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

      <AuditLogDetailModal
        isOpen={auditLogDetailModal.isOpen}
        onClose={auditLogDetailModal.close}
        data={auditLogDetailData}
      />
    </>
  );
};

export default AuditLog;
