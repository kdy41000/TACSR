import React, { useMemo } from "react";
import {
  Button,
  DateRangePicker,
  Input,
  SearchWrapper,
  Selectbox,
} from "../../components/ui";
import { resultOptions } from "../../constants/constants";
import { DataGridColDef, SelectboxOption } from "../../types";
import { DataGrid } from "../../components/data-grid";

import RmDetailModal from "./modal/rm-detail-modal";
import RmEquipModal from "./modal/rm-equip-modal";
import { useRmHistory } from "./hook/use-rm-history";

const RmHistory: React.FC = () => {
  const {
    codeStore,
    rmDetailModal,
    rmEquipModal,
    dateRange,
    setDateRange,
    rmTypeCd,
    setRmTypeCd,
    rmStatus,
    setRmStatus,
    searchRmUnqId,
    setSearchRmUnqId,
    searchText,
    setSearchText,
    rmDetailData,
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
    handleRmReAprv,
    handleRmTerm,
    handleDataExcelDownload,
  } = useRmHistory();

  const columnDefs: DataGridColDef[] = useMemo(
    () => [
      {
        field: "rmAprvDateUi",
        headerName: "RM 승인 시간",
        sortable: false,
        filter: true,
        cellStyle: { textAlign: "center" },
      },
      {
        field: "rmUnqId",
        headerName: "RM ID",
        sortable: false,
        filter: true,
      },
      {
        field: "rmTypNm",
        headerName: "RM 유형",
        sortable: true,
        filter: true,
      },
      {
        field: "rmStatNm",
        headerName: "RM 상태",
        sortable: true,
        filter: true,
        cellClass: (params) =>
          params.value === "성공"
            ? "color-positive"
            : params.value === "실패"
            ? "color-negative"
            : "",
      },
      {
        field: "rmAprvId",
        headerName: "RM 승인 ID",
        sortable: true,
        filter: true,
      },
      {
        field: "rmDateUi",
        headerName: "RM 기간",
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
            <DateRangePicker
              label={"RM 승인시간"}
              labelClass="mu-search-label w100"
              tooltip={"종료시간: 포함안됨"}
              startDate={dateRange.startDate}
              endDate={dateRange.endDate}
              onChange={({ startDate, endDate }) => {
                setDateRange({ startDate, endDate });
              }}
            />
            <Selectbox
              labelClass="mu-search-label"
              className="mu-search-item"
              label={"RM 유형"}
              options={codeStore.codes["RM_TYP_CD"]}
              autoWidth
              optionAll
              value={rmTypeCd}
              onOptionSelect={(e: SelectboxOption) => setRmTypeCd(e.value)}
            />
          </div>
          <div className="mu-search-row">
            <Selectbox
              label={"RM 상태"}
              labelClass="mu-search-label w100"
              className="mu-search-item"
              autoWidth
              options={resultOptions}
              optionAll
              value={rmStatus}
              onOptionSelect={(e: SelectboxOption) => setRmStatus(e.value)}
            />

            <Input
              label={"RM ID"}
              labelClass="mu-search-label"
              className="mu-search-item"
              type={"text"}
              value={searchRmUnqId}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setSearchRmUnqId(e.target.value)
              }
              onKeyDown={(e: React.KeyboardEvent) => {
                if (e.key === "Enter") handleSearch();
              }}
            />
            <Input
              label={"작업자 ID / 장비명"}
              labelClass="mu-search-label"
              className="mu-search-item"
              type={"text"}
              value={searchText}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setSearchText(e.target.value)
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
      <RmDetailModal
        isOpen={rmDetailModal.isOpen}
        onClose={rmDetailModal.close}
        onClickRmEquip={rmEquipModal.open}
        onRmReAprv={handleRmReAprv}
        onRmTerm={handleRmTerm}
        data={rmDetailData}
      />
      <RmEquipModal
        isOpen={rmEquipModal.isOpen}
        onClose={rmEquipModal.close}
        data={rmDetailData}
      />
    </>
  );
};

export default RmHistory;
