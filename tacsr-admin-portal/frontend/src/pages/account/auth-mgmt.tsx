import React, { useEffect, useMemo } from "react";
import { Button, Input, SearchWrapper, Selectbox } from "../../components/ui";
import { DataGridColDef, SelectboxOption } from "../../types";
import { DataGrid, EditableSelectbox } from "../../components/data-grid";
import { useAuthMgmt } from "./hook/use-auth-mgmt";

const AuthMgmt: React.FC = () => {
  const {
    codeStore,
    authLevel,
    setAuthLevel,
    menuName,
    setMenuName,
    isLoading,
    rowData,
    totalCount,
    timestamp,
    pagination,
    resetGrid,
    handleSelectionChange,
    handleSearch,
    handleUpdate,
    handleCellChange,
  } = useAuthMgmt();

  const columnDefs: DataGridColDef[] = useMemo(
    () => [
      {
        headerName: "",
        checkboxSelection: true,
        headerCheckboxSelection: false,
        width: 50,
      },
      {
        field: "idx",
        headerName: "NO",
        sortable: false,
        filter: false,
        width: 80,
        cellStyle: { textAlign: "center" },
        cellRenderer: (params: any) => params.rowIndex + 1,
      },
      {
        field: "menuName",
        headerName: "메뉴명",
        sortable: false,
        filter: false,
        width: 200,
        cellStyle: { textAlign: "left" },
        cellRenderer: (params) => {
          const isChild = !!params.data?.parentId;
          return (
            <span className={isChild ? "grid-indent" : ""}>{params.value}</span>
          );
        },
      },
      {
        field: "menuDesc",
        headerName: "메뉴설명",
        sortable: false,
        filter: true,
        width: 330,
        cellStyle: { textAlign: "left" },
      },
      {
        field: "menuAuth",
        headerName: "권한",
        sortable: false,
        filter: false,
        width: 250,
        cellStyle: { textAlign: "center" },
        cellRenderer: (params: any) => (
          <EditableSelectbox
            rowId={params.data.menuId}
            columnId={params.colDef.field}
            rowIdKey={"menuId"}
            value={params.value}
            options={codeStore.codes["ROLL_ID"] ?? []}
            updateData={handleCellChange}
          />
        ),
      },
    ],
    [handleCellChange, codeStore.codes]
  );

  useEffect(() => {
    const fetchCodes = async () => {
      await codeStore.fetchCodeList("ROLL_ID");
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
              labelClass="mu-search-label"
              label={"사용자 등급"}
              optionAll
              options={codeStore.codes["ROLL_ID"] ?? []}
              value={authLevel}
              onOptionSelect={(e: SelectboxOption) => setAuthLevel(e.value)}
            />
            <Input
              label={"메뉴명"}
              labelClass="mu-search-label"
              className="mu-search-item"
              placeholder="입력해주세요."
              type={"text"}
              value={menuName}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setMenuName(e.target.value)
              }
              onKeyDown={(e: React.KeyboardEvent) => {
                if (e.key === "Enter") handleSearch();
              }}
            />
          </div>
        </div>
        <div className="mu-search-btn">
          <Button label={"수정"} icon={"modify"} onClick={handleUpdate} />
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
        onSelectionChange={handleSelectionChange}
        pagination={pagination}
      />
    </>
  );
};

export default AuthMgmt;
