import React, { useEffect, useMemo } from "react";
import { Button, Input, SearchWrapper, Selectbox } from "../../components/ui";
import {
  DataGridColDef,
  PaginationState,
  SelectboxOption,
  SortModelItem,
} from "../../types";

import AuthModifyModal from "./modal/auth-modify-modal";
import { DataGrid } from "../../components/data-grid";
import { useAccountMgmt } from "./hook/use-account-mgmt";

const AccountMgmt: React.FC = () => {
  const {
    codeStore,
    userLevel,
    setUserLevel,
    searchOrgNm,
    setSearchOrgNm,
    searchType,
    setSearchType,
    searchValue,
    setSearchValue,
    passYn,
    setPassYn,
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
    handleInitFailCnt,
    handleOpenModifyModal,
    handleOnModify,
    handleDelete,
    handleDataExcelDownload,
    handleSortChange,
    handlePageChange,
    modifyData,
    authModifyModal,
  } = useAccountMgmt();

  const columnDefs: DataGridColDef[] = useMemo(
    () => [
      {
        field: "authNm",
        headerName: "권한",
        sortable: true,
        filter: false,
      },
      {
        field: "orgName",
        headerName: "팀명",
        sortable: true,
        filter: false,
      },
      {
        field: "userId",
        headerName: "사용자 ID",
        sortable: true,
        filter: false,
      },
      {
        field: "userName",
        headerName: "사용자명",
        sortable: true,
        filter: false,
      },
      {
        field: "frstLoginDtm",
        headerName: "최초접속일",
        sortable: true,
        filter: false,
      },
      {
        field: "lastLogginTime",
        headerName: "마지막접속일",
        sortable: true,
        filter: false,
      },
      {
        field: "passDayUi",
        headerName: "로그인경과",
        sortable: true,
        filter: false,
      },
      {
        field: "passYn",
        headerName: "활성화 여부",
        sortable: true,
        filter: false,
      },
      {
        field: "loginFailCnt",
        headerName: "로그인 실패 횟수",
        sortable: false,
        filter: false,
        width: 160,
        cellRenderer: (params: any) => (
          <>
            <Button
              label={"초기화"}
              className="mu-btn-outline mu-btn-negative"
              onClick={() => handleInitFailCnt(params.data.userId)}
            />
            <span>{params.data.loginFailCnt}</span>
          </>
        ),
      },
      {
        field: "buttons",
        headerName: "기능",
        sortable: false,
        filter: false,
        width: 250,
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
              onClick={() => handleDelete(params.data.userId)}
            />
          </>
        ),
      },
    ],
    [handleInitFailCnt, handleOpenModifyModal, handleDelete]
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
      await codeStore.fetchCodeList("ROLL_ID");
      handleSearch();
    };

    fetchCodes();
  }, [codeStore]);

  return (
    <>
      <SearchWrapper>
        <div className="mu-search-group">
          <div className="mu-search-row">
            <Selectbox
              labelClass="mu-search-label"
              label={"권한"}
              optionAll
              options={codeStore.codes["ROLL_ID"] ?? []}
              value={userLevel}
              onOptionSelect={(e: SelectboxOption) => setUserLevel(e.value)}
            />

            <Input
              label={"팀명"}
              labelClass="mu-search-label"
              className="mu-search-item"
              type={"text"}
              value={searchOrgNm}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setSearchOrgNm(e.target.value)
              }
              onKeyDown={(e: React.KeyboardEvent) => {
                if (e.key === "Enter") handleSearch();
              }}
            />

            <div className="mu-search-set">
              <Selectbox
                labelClass="mu-search-label"
                label={"조회 옵션"}
                optionAll
                options={[
                  { label: "사용자 ID", value: "id" },
                  { label: "사용자명", value: "name" },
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

            <Selectbox
              labelClass="mu-search-label"
              label={"활성화 여부"}
              optionAll
              options={[
                { label: "활성화", value: "Y" },
                { label: "비활성화", value: "N" },
              ]}
              value={passYn}
              onOptionSelect={(e: SelectboxOption) => setPassYn(e.value)}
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
        onRowClick={(row) => console.log("Row clicked:", row)}
        onSelectionChange={handleSelectionChange}
        pagination={pagination}
        setPagination={handlePageChange}
        onPageChange={handlePageChangeEvent}
        autoColumnWidth
      />
      <AuthModifyModal
        isOpen={authModifyModal.isOpen}
        onClose={authModifyModal.close}
        onModify={handleOnModify}
        data={modifyData}
      />
    </>
  );
};

export default AccountMgmt;
