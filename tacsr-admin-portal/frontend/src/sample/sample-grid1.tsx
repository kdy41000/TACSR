import React, { useMemo } from "react";
import { Button, SearchWrapper } from "../components/ui";
import {
  EditableInput,
  EditableRadio,
  EditableSelectbox,
} from "../components/data-grid";
import { $axios } from "../api";
import dayjs from "dayjs";
import {
  PaginationState,
  SortModelItem,
  SelectboxOption,
  DataGridColDef,
} from "../types";
import { DataGrid } from "../components/data-grid";
import { useGridData } from "../hooks/data-grid";

const SampleGrid1: React.FC = () => {
  const {
    isLoading,
    setIsLoading,
    resetGrid,
    setResetGrid,
    rowData,
    setRowData,
    totalCount,
    setTotalCount,
    timestamp,
    setTimestamp,
    selectedRows,
    sorting,
    pagination,
    getGridParams,
    handleCellChange,
    handleSelectionChange,
    handleSortChange,
    handlePageChange,
  } = useGridData({ initialPagination: { pageIndex: 0, pageSize: 50 } });

  const statusOptions: SelectboxOption[] = Array.from(
    { length: 50 },
    (_, i) => ({
      value: String(i + 1),
      label: String(i + 1),
    })
  );

  /** ------------------- fetchData ------------------- */
  const fetchData = async (sort = sorting, page = pagination) => {
    const params = getGridParams(sort, page);

    try {
      setIsLoading(true);
      const response = await $axios.post("/sample/grid1", params);
      if (response.data.success) {
        setRowData(response.data.result.items);
        setTotalCount(response.data.result.totalCount);
        setTimestamp(response.data.result.timestamp);
      }
    } finally {
      setIsLoading(false);
    }
  };

  /** ------------------- Event Handlers ------------------- */
  const handleSearch = async () => {
    setResetGrid(true);
    await fetchData([], { pageIndex: 0, pageSize: 50 });
    setResetGrid(false);
  };

  const handleServerSortChanged = async (sortModel: SortModelItem[]) => {
    handleSortChange(sortModel);
    await fetchData(sortModel, pagination);
  };

  const handlePageChangeEvent = async (page: PaginationState) => {
    handlePageChange(page);
    await fetchData(sorting, page);
  };

  const handleUpdate = () => {
    console.log(selectedRows);
  };

  /** ------------------- Column Definitions ------------------- */
  const columnDefs: DataGridColDef[] = useMemo(
    () => [
      {
        headerName: "",
        checkboxSelection: true,
        headerCheckboxSelection: true,
        //width: 50,
      },
      { headerName: "ID", field: "id", tooltip: ["ABCD", "EFG"] },
      {
        headerName: "Name",
        field: "name",
        //width: 180,
        sortable: true,
        filter: true,
        cellRenderer: (params: any) => (
          <EditableInput
            rowId={params.data.id}
            columnId={params.colDef.field}
            rowIdKey={"id"}
            value={params.value}
            updateData={handleCellChange}
          />
        ),
      },
      {
        headerName: "Age",
        field: "age",
        //width: 150,
        sortable: true,
        cellRenderer: (params: any) => (
          <EditableSelectbox
            rowId={params.data.id}
            columnId={params.colDef.field}
            rowIdKey={"id"}
            value={params.value}
            options={statusOptions}
            updateData={handleCellChange}
          />
        ),
      },
      {
        headerName: "Enable",
        field: "enableYn",
        //width: 250,
        cellRenderer: (params: any) => (
          <EditableRadio
            rowId={params.data.id}
            columnId={params.colDef.field}
            rowIdKey={"id"}
            selectedValue={params.value}
            options={[
              { value: "Y", label: "활성" },
              { value: "N", label: "비활성" },
            ]}
            name={`radio-${params.data.id}-${params.colDef.field}`}
            updateData={handleCellChange}
          />
        ),
      },
      {
        headerName: "등록일",
        field: "createdAt",
        //width: 200,
        cellRenderer: (params: any) =>
          dayjs(params.value).format("YYYY-MM-DD HH:mm:ss"),
      },
    ],
    [handleCellChange]
  );

  return (
    <>
      <SearchWrapper>
        <div className="mu-search-group">
          <div className="mu-search-btn">
            <Button
              label="조회"
              variant="primary"
              icon="search"
              onClick={handleSearch}
            />
            <Button label="수정" variant="secondary" onClick={handleUpdate} />
          </div>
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
      />
    </>
  );
};

export default SampleGrid1;
