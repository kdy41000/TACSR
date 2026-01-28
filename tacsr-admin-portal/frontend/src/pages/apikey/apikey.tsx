import React, { useMemo } from "react";
import {
  SearchWrapper,
  DateRangePicker,
  Button,
  Selectbox,
  Input,
  Checkbox,
} from "../../components/ui";
import { PaginationState, SortModelItem, SelectboxOption } from "../../types";
import { ColDef } from "ag-grid-community";
import { DataGrid, EditableRadio } from "../../components/data-grid";
import { useApiKey } from "./hook/use-apikey";
import ApiKeyModal from "./modal/apikey-modal";
import ApiKeyModifyModal from "./modal/apikey-modify-modal";
import { emsExpStatOptions, optionsYn } from "../../constants/constants";

const Apikey: React.FC = () => {
  const {
    dateRange,
    setDateRange,
    searchDateAll,
    setSearchDateAll,
    searchEqpEmsNm,
    setSearchEqpEmsNm,
    searchEmsIp,
    setSearchEmsIp,
    searchActiveYn,
    setSearchActiveYn,
    searchDelYn,
    setSearchDelYn,
    modifyModal,
    rowData,
    resetGrid,
    timestamp,
    totalCount,
    isLoading,
    pagination,
    sorting,
    fetchData,
    handleSearch,
    handleDataExcelDownload,
    handleOpenModifyModal,
    modifyData,
    handleDelete,
    handleRestore,
    handleSortChange,
    handlePageChange,
    handleSelectionChange,
    handleActiveYnChange,
    handelModify,
    handleOpenApiKeyModal,
    apiKeyModal,
    apiKeyInfo,
  } = useApiKey();

  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        field: "eqpEmsNm",
        headerName: "EMS명",
        sortable: true,
        filter: true,
      },
      {
        field: "emsIp",
        headerName: "IP",
        sortable: true,
        filter: true,
      },
      {
        field: "apiKey",
        headerName: "API키",
        sortable: false,
        filter: false,
        width: 150,
        cellRenderer: (params: any) => (
          <>
            <Button
              label={"보기"}
              className="mu-btn-outline"
              onClick={() => handleOpenApiKeyModal(params.data)}
            />
          </>
        ),
      },
      {
        field: "ttlExpDtm",
        headerName: "TTL 만료일",
        sortable: false,
        filter: false,
      },
      {
        field: "lastUseDtm",
        headerName: "최종사용일",
        sortable: true,
        filter: false,
      },
      {
        field: "frstRegDtm",
        headerName: "최초등록일시",
        sortable: false,
        filter: false,
      },
      {
        field: "activeYn",
        headerName: "활성상태 ON/OFF",
        sortable: false,
        filter: false,
        cellRenderer: (params: any) => (
          <>
            <EditableRadio
              rowId={params.data.mgrId}
              columnId={params.colDef.field}
              selectedValue={params.value}
              rowIdKey={"mgrId"}
              options={[
                { value: "Y", label: "ON" },
                { value: "N", label: "OFF" },
              ]}
              name={`radio-${params.data.mgrId}-${params.colDef.field}`}
              updateData={handleActiveYnChange}
            />
          </>
        ),
      },
      {
        field: "delYn",
        headerName: "삭제상태",
        sortable: true,
        filter: false,
        cellClass: (params) =>
          params.value === "N" ? "color-positive" : "color-negative",
      },
      {
        field: "button",
        headerName: "TTL 만료일 변경",
        sortable: false,
        filter: false,
        cellRenderer: (param: any) => (
          <>
            <Button
              label={"변경"}
              className="mu-btn-outline"
              onClick={() => handleOpenModifyModal(param.data)}
            />
          </>
        ),
      },
      {
        field: "button",
        headerName: "기능",
        sortable: false,
        filter: false,
        cellRenderer: (param: any) =>
          param.data?.delYn === "N" ? (
            <Button
              label={"삭제"}
              className="mu-btn-negative"
              onClick={() => handleDelete(param.data)}
            />
          ) : (
            <Button
              label={"원복"}
              className="mu-btn-primary"
              onClick={() => handleRestore(param.data)}
            />
          ),
      },
    ],
    [
      handleDelete,
      handleRestore,
      handleOpenApiKeyModal,
      handleActiveYnChange,
      handleOpenModifyModal,
    ]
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
            <DateRangePicker
              label={"만료일"}
              labelClass="mu-search-label"
              startDate={dateRange.startDate}
              endDate={dateRange.endDate}
              onChange={({ startDate, endDate }) => {
                setDateRange({ startDate, endDate });
              }}
            />
            <Checkbox
              label={"전체"}
              checked={searchDateAll}
              onChange={(e: any) => setSearchDateAll(e.target.checked)}
            />
          </div>
          <div className="mu-search-row">
            <Input
              type="text"
              placeholder="입력해주세요."
              label="EMS명"
              labelClass="mu-search-label"
              className="mu-search-item"
              value={searchEqpEmsNm}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setSearchEqpEmsNm(e.target.value)
              }
              onKeyDown={(e: React.KeyboardEvent) => {
                if (e.key === "Enter") handleSearch();
              }}
            />
            <Input
              type="text"
              placeholder="입력해주세요."
              label="IP"
              labelClass="mu-search-label"
              className="mu-search-item"
              value={searchEmsIp}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setSearchEmsIp(e.target.value)
              }
              onKeyDown={(e: React.KeyboardEvent) => {
                if (e.key === "Enter") handleSearch();
              }}
            />
            <Selectbox
              label={"활성상태"}
              labelClass="mu-search-label w90"
              className="mu-search-item"
              optionAll
              options={emsExpStatOptions}
              value={searchActiveYn}
              onOptionSelect={(e: SelectboxOption) =>
                setSearchActiveYn(e.value)
              }
            />
            <Selectbox
              label={"삭제상태"}
              labelClass="mu-search-label"
              className="mu-search-item"
              optionAll
              options={optionsYn}
              value={searchDelYn}
              onOptionSelect={(e: SelectboxOption) => setSearchDelYn(e.value)}
            />
          </div>
        </div>
        <div className="mu-search-btn">
          <Button
            label={"등록"}
            icon={"plus"}
            iconPosition={"left"}
            onClick={() => handleOpenModifyModal()}
          />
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
        onRowClick={(row) => console.log("Row clicked:", row)}
        onSelectionChange={handleSelectionChange}
        pagination={pagination}
        setPagination={handlePageChange}
        onPageChange={handlePageChangeEvent}
        autoColumnWidth
      />
      <ApiKeyModifyModal
        isOpen={modifyModal.isOpen}
        onClose={modifyModal.close}
        onModify={handelModify}
        data={modifyData}
      />
      <ApiKeyModal
        isOpen={apiKeyModal.isOpen}
        onClose={apiKeyModal.close}
        apiKeyInfo={apiKeyInfo}
      />
    </>
  );
};

export default Apikey;
