import React, { useEffect, useMemo } from "react";
import { Button, Input, SearchWrapper, Selectbox } from "../../components/ui";
import { PaginationState, SelectboxOption, SortModelItem } from "../../types";

import { ColDef } from "ag-grid-community";
import { DataGrid, EditableInput } from "../../components/data-grid";
import { useCode } from "./hook/use-code-mgmt";

import CdIdModifyModal from "./modal/cdId-modify-modal";
import CodeCreateModal from "./modal/code-create-modal";
import { optionsYn } from "../../constants/constants";

const Code: React.FC = () => {
  const {
    codeStore,
    searchCdGrpId,
    setSearchCdGrpId,
    searchCdId,
    setSearchCdId,
    searchCdValue,
    setSearchCdValue,
    searchUseYn,
    setSearchUseYn,
    isLoading,
    rowData,
    totalCount,
    timestamp,
    resetGrid,
    pagination,
    sorting,
    handleCellChange,
    handleSelectionChange,
    fetchData,
    handleSearch,
    handleOpenCreateModal,
    handleOnCreate,
    codeCreateModal,
    handleModify,
    handleDelete,
    handleRestore,
    handleSortChange,
    handlePageChange,
    handleOpenCdIdModifyModal,
    cdIdModifyModal,
    onCdIdModify,
    cdIdModifyData,
  } = useCode();

  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        headerName: "",
        checkboxSelection: true,
        headerCheckboxSelection: true,
        width: 50,
      },
      {
        field: "grpNm",
        headerName: "코드그룹",
        sortable: true,
        filter: true,
        width: 200,
      },
      {
        field: "cdId",
        headerName: "코드ID",
        sortable: true,
        filter: true,
        width: 150,
        tooltip: ["코드ID를 수정하려면 텍스트를 클릭해주세요."],
        cellStyle: { textAlign: "center" },
        cellRenderer: (params: any) => (
          <a
            href="javascript:void(0);"
            className="ag-grid-link"
            onClick={() => handleOpenCdIdModifyModal(params.data)}
          >
            {params.value}
          </a>
        ),
      },
      {
        field: "cdValue",
        headerName: "코드명",
        sortable: true,
        filter: true,
        width: 280,
        cellRenderer: (params: any) => (
          <EditableInput
            rowId={params.data.cdKey}
            columnId={params.colDef.field}
            value={params.value}
            updateData={(rowId, columnId, value, rowIdKey) =>
              handleCellChange(params.api, rowId, columnId, value, rowIdKey)
            }
            rowIdKey={"cdKey"}
          />
        ),
      },
      {
        field: "cdDesc",
        headerName: "코드설명",
        sortable: true,
        filter: true,
        width: 350,
        cellRenderer: (params: any) => (
          <EditableInput
            rowId={params.data.cdKey}
            columnId={params.colDef.field}
            value={params.value}
            updateData={(rowId, columnId, value, rowIdKey) =>
              handleCellChange(params.api, rowId, columnId, value, rowIdKey)
            }
            rowIdKey={"cdKey"}
          />
        ),
      },
      {
        field: "viewSeq",
        headerName: "조회순서",
        sortable: true,
        filter: true,
        width: 120,
        cellRenderer: (params: any) => (
          <EditableInput
            rowId={params.data.cdKey}
            columnId={params.colDef.field}
            value={params.value}
            numericOnly={true}
            updateData={(rowId, columnId, value, rowIdKey) =>
              handleCellChange(params.api, rowId, columnId, value, rowIdKey)
            }
            rowIdKey={"cdKey"}
          />
        ),
      },
      {
        field: "frstRegDtm",
        headerName: "최초등록일시",
        sortable: true,
        filter: true,
        width: 160,
        cellStyle: { textAlign: "center" },
      },
      {
        field: "frstRegId",
        headerName: "최초등록자ID",
        sortable: true,
        filter: true,
        width: 160,
        cellStyle: { textAlign: "center" },
      },
      {
        field: "lastUpdDtm",
        headerName: "최종수정일시",
        sortable: true,
        filter: true,
        width: 160,
        cellStyle: { textAlign: "center" },
      },
      {
        field: "lastUpdId",
        headerName: "최종수정자ID",
        sortable: true,
        filter: true,
        width: 160,
        cellStyle: { textAlign: "center" },
      },
      {
        field: "useYn",
        headerName: "사용여부",
        sortable: true,
        filter: true,
        width: 130,
        cellStyle: { textAlign: "center" },
        cellClass: (params) =>
          params.value === "Y" ? "color-positive" : "color-negative",
      },
      {
        field: "buttons",
        headerName: "기능",
        sortable: false,
        filter: false,
        width: 200,
        cellRenderer: (params: any) =>
          params.data?.useYn === "Y" ? (
            <Button
              label={"삭제"}
              className="mu-btn-negative"
              onClick={() => handleDelete(params.data)}
            />
          ) : (
            <Button
              label={"원복"}
              className="mu-btn-primary"
              onClick={() => handleRestore(params.data)}
            />
          ),
      },
    ],
    [handleCellChange, handleDelete, handleOpenCdIdModifyModal],
  );

  const handleServerSortChanged = async (sortModel: SortModelItem[]) => {
    handleSortChange(sortModel);
    await fetchData(sortModel, pagination);
  };

  const handlePageChangeEvent = async (page: PaginationState) => {
    handlePageChange(page);
    await fetchData(sorting, page);
  };

  useEffect(() => {
    const fetchCodes = async () => {
      await codeStore.fetchCodeGroupList();
      handleSearch();
    };

    fetchCodes();
  }, []);

  return (
    <>
      <SearchWrapper>
        <div className="mu-search-group">
          <div className="mu-search-row">
            <Selectbox
              label={"코드그룹"}
              labelClass="mu-search-label"
              className="mu-search-item"
              autoWidth
              optionAll
              options={codeStore.codeGroups}
              value={searchCdGrpId}
              onOptionSelect={(e: SelectboxOption) => setSearchCdGrpId(e.value)}
            />
            <Input
              type="text"
              placeholder="입력해주세요."
              label="코드ID"
              labelClass="mu-search-label"
              className="mu-search-item"
              value={searchCdId}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setSearchCdId(e.target.value)
              }
              onKeyDown={(e: React.KeyboardEvent) => {
                if (e.key === "Enter") handleSearch();
              }}
            />
            <Input
              type="text"
              placeholder="입력해주세요."
              label="코드명"
              labelClass="mu-search-label"
              className="mu-search-item"
              value={searchCdValue}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setSearchCdValue(e.target.value)
              }
              onKeyDown={(e: React.KeyboardEvent) => {
                if (e.key === "Enter") handleSearch();
              }}
            />
            <Selectbox
              label={"사용여부"}
              labelClass="mu-search-label"
              className="mu-search-item"
              autoWidth
              optionAll
              options={optionsYn}
              value={searchUseYn}
              onOptionSelect={(e: SelectboxOption) => setSearchUseYn(e.value)}
            />
          </div>
        </div>
        <div className="mu-search-btn">
          <Button
            label={"등록"}
            icon={"plus"}
            iconPosition={"left"}
            onClick={handleOpenCreateModal}
          />
          <Button
            label={"수정"}
            icon={"modify"}
            iconPosition={"left"}
            onClick={handleModify}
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
        pagination={pagination}
        setPagination={handlePageChange}
        onPageChange={handlePageChangeEvent}
      />
      <CodeCreateModal
        isOpen={codeCreateModal.isOpen}
        onClose={codeCreateModal.close}
        onCreate={handleOnCreate}
        codeStore={codeStore}
      />
      <CdIdModifyModal
        isOpen={cdIdModifyModal.isOpen}
        onClose={cdIdModifyModal.close}
        onModify={onCdIdModify}
        data={cdIdModifyData}
      />
    </>
  );
};

export default Code;
