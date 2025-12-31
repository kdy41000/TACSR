import React, { useEffect, useMemo } from "react";
import {
  SearchWrapper,
  Button,
  Selectbox,
  Input,
  FilterSelectbox,
} from "../../components/ui";
import {
  PaginationState,
  SelectboxOption,
  FilterSelectboxOption,
  SortModelItem,
} from "../../types";

import { ColDef } from "ag-grid-community";
import { DataGrid } from "../../components/data-grid";
import { useEqpMgmt } from "./hook/use-eqp-mgmt";
import EqpModifyModal from "./modal/eqp-modify-modal";
import ParentEqpModal from "./modal/parent-eqp-modal";
import DupIpModal from "./modal/dup-ip-modal";

const EqpMgmt: React.FC = () => {
  const {
    codeStore,
    searchMtsoId,
    setSearchMtsoId,
    searchEqpClId,
    setSearchEqpClId,
    searchEqpNm,
    setSearchEqpNm,
    searchRepIpAddr,
    setSearchRepIpAddr,
    rowData,
    resetGrid,
    timestamp,
    totalCount,
    isLoading,
    pagination,
    sorting,
    handleSelectionChange,
    fetchData,
    handleSearch,
    handleDataExcelDownload,
    handleOpenModifyModal,
    eqpModifyModal,
    modifyData,
    dupIpListData,
    dupIpModal,
    handleDelete,
    handleSortChange,
    handlePageChange,
    parentEqpModal,
    handleOpenParentEqpModal,
    handleOnParentEqpSelected,
    selectedParentEqpData,
    handleOnSave,
    handleOnContinueSave,
  } = useEqpMgmt();

  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        field: "mtsoNm",
        headerName: "국사",
        sortable: true,
        filter: true,
      },
      {
        field: "splyBpNm",
        headerName: "벤더",
        sortable: true,
        filter: true,
      },
      {
        field: "eqpClNm",
        headerName: "장비군",
        sortable: true,
        filter: true,
      },
      {
        field: "emsId",
        headerName: "(상위)장비ID",
        sortable: true,
        filter: true,
      },
      {
        field: "emsNm",
        headerName: "(상위)장비명",
        sortable: true,
        filter: true,
      },
      {
        field: "emsIp",
        headerName: "(상위)장비 IP",
        sortable: true,
        filter: true,
      },
      {
        field: "eqpId",
        headerName: "장비ID",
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
        field: "eqpEmsNm",
        headerName: "EMS의 장비명",
        sortable: true,
        filter: true,
      },
      {
        field: "repIpAddr",
        headerName: "장비 IP",
        sortable: true,
        filter: true,
      },
      {
        field: "repIpAddr1",
        headerName: "장비 IP_2",
        sortable: true,
        filter: true,
      },
      {
        field: "repIpAddr2",
        headerName: "장비 IP_3",
        sortable: true,
        filter: true,
      },
      {
        field: "buttons",
        headerName: "기능",
        sortable: false,
        filter: false,
        width: 200,
        cellRenderer: (params: any) => (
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
        ),
      },
    ],
    [handleDelete, handleOpenModifyModal]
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
      await codeStore.fetchCodeList("MTSO_LIST");
      await codeStore.fetchCodeList("CL_LIST");
      await codeStore.fetchCodeList("SRVC_NET");
      await codeStore.fetchCodeList("VENDOR");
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
              label={"국사"}
              labelClass="mu-search-label"
              className="mu-search-item"
              widthClass="w200"
              optionAll
              options={codeStore.codes["MTSO_LIST"] ?? []}
              value={searchMtsoId}
              onOptionSelect={(e: SelectboxOption) => setSearchMtsoId(e.value)}
            />
            <FilterSelectbox
              labelClass="mu-search-label"
              label={"장비군"}
              options={codeStore.codes["CL_LIST"] ?? []}
              value={searchEqpClId}
              onOptionSelect={(e: FilterSelectboxOption) =>
                setSearchEqpClId(e.value)
              }
            />
            <Input
              type="text"
              placeholder="입력해주세요."
              label="장비명"
              labelClass="mu-search-label"
              className="mu-search-item"
              value={searchEqpNm}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setSearchEqpNm(e.target.value)
              }
              onKeyDown={(e: React.KeyboardEvent) => {
                if (e.key === "Enter") handleSearch();
              }}
            />
            <Input
              type="text"
              placeholder="입력해주세요."
              label="장비 IP"
              labelClass="mu-search-label"
              className="mu-search-item"
              value={searchRepIpAddr}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setSearchRepIpAddr(e.target.value)
              }
              onKeyDown={(e: React.KeyboardEvent) => {
                if (e.key === "Enter") handleSearch();
              }}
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
      <EqpModifyModal
        isOpen={eqpModifyModal.isOpen}
        onClose={eqpModifyModal.close}
        handleOpenParentEqpModal={handleOpenParentEqpModal}
        selectedEqpData={selectedParentEqpData}
        onSave={handleOnSave}
        data={modifyData}
      />
      <ParentEqpModal
        isOpen={parentEqpModal.isOpen}
        onClose={parentEqpModal.close}
        onSelected={handleOnParentEqpSelected}
      />
      <DupIpModal
        isOpen={dupIpModal.isOpen}
        onClose={dupIpModal.close}
        onContinueSave={handleOnContinueSave}
        list={dupIpListData}
      />
    </>
  );
};

export default EqpMgmt;
