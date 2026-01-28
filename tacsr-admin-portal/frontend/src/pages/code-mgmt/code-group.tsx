import React, { useEffect, useMemo } from "react";
import { SearchWrapper, Button, Selectbox } from "../../components/ui";
import { PaginationState, SelectboxOption, SortModelItem } from "../../types";

import { ColDef } from "ag-grid-community";
import { DataGrid } from "../../components/data-grid";
import { useCodeGroup } from "./hook/use-code-group";

import CodeGroupModifyModal from "./modal/code-group-modify-modal";
import CodeGroupCreateModal from "./modal/code-group-create-modal";
import { optionsYn } from "../../constants/constants";

const CodeGroup: React.FC = () => {
  const {
    codeStore,
    searchCdGrpId,
    setSearchCdGrpId,
    searchUseYn,
    setSearchUseYn,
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
    handleOpenCreateModal,
    handleOnCreate,
    codeGroupCreateModal,
    handleOpenModifyModal,
    handleOnModify,
    handleDelete,
    handleRestore,
    handleSortChange,
    handlePageChange,
    modifyData,
    codeGroupModifyModal,
  } = useCodeGroup();

  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        field: "grpNm",
        headerName: "코드그룹",
        sortable: true,
        filter: true,
      },
      {
        field: "grpDesc",
        headerName: "코드그룹설명",
        sortable: true,
        filter: true,
      },
      {
        field: "frstRegDtm",
        headerName: "최초등록일시",
        sortable: true,
        filter: true,
        cellStyle: { textAlign: "center" },
      },
      {
        field: "frstRegId",
        headerName: "최초등록자ID",
        sortable: true,
        filter: true,
        cellStyle: { textAlign: "center" },
      },
      {
        field: "lastUpdDtm",
        headerName: "최종수정일시",
        sortable: true,
        fifilterler: true,
        cellStyle: { textAlign: "center" },
      },
      {
        field: "lastUpdId",
        headerName: "최종수정자ID",
        sortable: true,
        filter: true,
        cellStyle: { textAlign: "center" },
      },
      {
        field: "useYn",
        headerName: "사용여부",
        sortable: true,
        filter: true,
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
            <>
              <Button
                label={"수정"}
                className="mu-btn-outline"
                onClick={() => handleOpenModifyModal(params.data)}
              />
              <Button
                label={"삭제"}
                className="mu-btn-negative"
                onClick={() => handleDelete(params.data)}
              />
            </>
          ) : (
            <Button
              label={"원복"}
              className="mu-btn-primary"
              onClick={() => handleRestore(params.data)}
            />
          ),
      },
    ],
    [handleDelete, handleOpenModifyModal, handleRestore]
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
        onRowClick={(row) => console.log("Row clicked:", row)}
        onSelectionChange={handleSelectionChange}
        pagination={pagination}
        setPagination={handlePageChange}
        onPageChange={handlePageChangeEvent}
        autoColumnWidth
      />
      <CodeGroupModifyModal
        isOpen={codeGroupModifyModal.isOpen}
        onClose={codeGroupModifyModal.close}
        onModify={handleOnModify}
        data={modifyData}
      />
      <CodeGroupCreateModal
        isOpen={codeGroupCreateModal.isOpen}
        onClose={codeGroupCreateModal.close}
        onCreate={handleOnCreate}
      />
    </>
  );
};

export default CodeGroup;
