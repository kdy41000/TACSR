import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { AgGridReact } from "ag-grid-react";
import type {
  CellClickedEvent,
  CellDoubleClickedEvent,
} from "ag-grid-community";
import "ag-grid-community/styles/ag-grid.css";
import "ag-grid-community/styles/ag-theme-alpine.css";
import Pagination from "./footer/pagination";
import { DataGridType, SortModelItem } from "../../types";
import BoardToolbar from "./header/board-toolbar";
import { useGridColumns } from "./hook/grid-columns";

const DataGrid: React.FC<DataGridType> = ({
  totalCount,
  insertCount = null,
  duplicateCount = null,
  timestamp,

  rowData,
  columnDefs,
  resetGrid = false,
  isLoading = false,
  onServerSortChanged,
  onRowClick,
  onSelectionChange,
  onCellDblClick,

  pagination,
  setPagination,
  onPageChange,

  showDeleteButton = false,
  onDeleteClick,

  autoColumnWidth = false,
}) => {
  const [selectedRowId, setSelectedRowId] = useState<string | number | null>(
    null
  );
  const [sortModel, setSortModel] = useState<SortModelItem[]>([]);

  const [gridApi, setGridApi] = useState<any>(null);
  const [gridColumnApi, setGridColumnApi] = useState<any>(null);
  const [colWidths, setColWidths] = useState<{ [key: string]: number }>({});
  const hasResetRef = useRef(false);

  const onFilterReset = () => {
    gridApi.getFilterInstance((instance: any) => {
      if (instance && instance.setModel) {
        instance.setModel(null);
        instance.afterGuiAttached?.();
      }
    });
    gridApi.setFilterModel(null);
  };

  useEffect(() => {
    if (resetGrid && gridApi && !hasResetRef.current) {
      hasResetRef.current = true;

      setSelectedRowId(null);
      setSortModel([]);
      gridApi.deselectAll();
      gridApi.getColumnDefs().forEach((col: any) => (col.sort = null));
      gridApi.refreshHeader();

      onFilterReset();

      if (pagination && setPagination) {
        setPagination({ ...pagination, pageIndex: 0 });
      }
    }
    setColWidths({});
    if (!resetGrid) hasResetRef.current = false;
  }, [resetGrid, gridApi, pagination, setPagination]);

  const onGridReady = (params: any) => {
    setGridApi(params.api);
    setGridColumnApi(params.columnApi);
  };

  const sortChanged = (newSortModel: SortModelItem[]) => {
    setSortModel(newSortModel);
    setSelectedRowId(null);
    gridApi?.deselectAll();
    onServerSortChanged?.(newSortModel);
  };

  const cols = useGridColumns(
    columnDefs,
    sortModel,
    sortChanged,
    onFilterReset
  );

  const handleColumnResized = useCallback((params: any) => {
    if (!params.finished) return;
    if (!params.column) return;

    const colId = params.column.getColId();
    const width = params.column.getActualWidth();

    setColWidths((prev) => ({
      ...prev,
      [colId]: width,
    }));
  }, []);

  const colsWidth = useMemo(() => {
    return cols.map((col) => ({
      ...col,
      width: colWidths[col.field] || col.width,
    }));
  }, [cols, colWidths]);

  const handleCellClicked = useCallback(
    (event: CellClickedEvent) => {
      const target = event.event?.target as HTMLElement;
      if (
        target.closest(".ag-selection-checkbox") ||
        target.closest("input") ||
        target.closest("select") ||
        target.closest("button") ||
        target.closest('[class*="_labelText"]') ||
        target.closest('[class*="_checkbox"]')
      )
        return;
      const colId = event.column.getColId();
      const field = event.colDef.field;
      const headerName = event.colDef.headerName;
      if (!field && headerName === "") return;

      setSelectedRowId(event.data._rowId);
      onRowClick?.({ ...event.data, colId, field, headerName });
    },
    [onRowClick]
  );

  const handleCellDoubleClicked = useCallback(
    (event: CellDoubleClickedEvent) => {
      const target = event.event?.target as HTMLElement;
      if (
        target.closest(".ag-selection-checkbox") ||
        target.closest("input") ||
        target.closest("select") ||
        target.closest("button") ||
        target.closest('[class*="_labelText"]') ||
        target.closest('[class*="_checkbox"]')
      )
        return;
      const colId = event.column.getColId();
      const field = event.colDef.field;
      const headerName = event.colDef.headerName;
      if (!field && headerName === "") return;

      onCellDblClick?.({ ...event.data, colId, field, headerName });
    },
    [onCellDblClick]
  );

  const rowClassRules = useMemo(
    () => ({
      "highlight-row": (params: any) => params.data._rowId === selectedRowId,
    }),
    [selectedRowId]
  );

  useEffect(() => {
    if (!gridApi) return;
    gridApi.redrawRows();
  }, [selectedRowId, gridApi]);

  const preparedRowData = useMemo(
    () => rowData.map((r, index) => ({ _rowId: index + 1, ...r })),
    [rowData]
  );

  useEffect(() => {
    if (!gridApi) return;

    gridApi.deselectAll();
    setSelectedRowId(null);
  }, [preparedRowData, gridApi]);

  const getCellFont = () => {
    const cell = document.querySelector(".ag-cell-value") as HTMLElement;

    if (!cell) return "13px Pretendard";

    const style = window.getComputedStyle(cell);

    return `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
  };

  useEffect(() => {
    if (
      !autoColumnWidth ||
      !gridApi ||
      !gridColumnApi ||
      isLoading ||
      preparedRowData.length === 0
    )
      return;

    const allCols = gridColumnApi.getAllColumns();
    if (!allCols || allCols.length === 0) return;

    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.font = getCellFont();

    const PADDING = 82;
    const MIN_WIDTH = 100;
    const MAX_WIDTH = 300;

    const states = allCols.map((col: any) => {
      const def = col.getColDef();
      const colId = col.getColId();

      if (def.width) {
        return { colId, width: def.width };
      }

      let maxWidth = ctx.measureText(String(def.headerName ?? colId)).width;

      for (let i = 0; i < preparedRowData.length; i++) {
        const field = def.field;
        const value = field ? preparedRowData[i][field] : "";
        const text = String(value ?? "");
        const width = ctx.measureText(text).width;
        if (width > maxWidth) maxWidth = width;
      }

      let finalWidth = Math.ceil(maxWidth + PADDING);
      if (finalWidth < MIN_WIDTH) finalWidth = MIN_WIDTH;
      if (finalWidth > MAX_WIDTH) finalWidth = MAX_WIDTH;

      return { colId, width: finalWidth };
    });

    gridColumnApi.applyColumnState({
      state: states,
      applyOrder: false,
    });
  }, [gridApi, gridColumnApi, isLoading, preparedRowData]);

  useEffect(() => {
    if (!gridApi) return;
    if (isLoading) {
      gridApi.showLoadingOverlay();
    } else if (preparedRowData.length === 0) {
      gridApi.showNoRowsOverlay();
    } else {
      gridApi.hideOverlay();
    }
  }, [isLoading, gridApi, preparedRowData]);

  const lastPageIndex = pagination
    ? Math.max(Math.ceil(totalCount / pagination.pageSize) - 1, 0)
    : 0;

  const goToPage = (pageIndex: number) => {
    if (!pagination || !setPagination) return;
    if (pageIndex < 0 || pageIndex > lastPageIndex) return;

    onFilterReset();

    const newPagination = { ...pagination, pageIndex };
    setPagination(newPagination);
    onPageChange?.(newPagination);

    setTimeout(() => {
      gridApi?.ensureIndexVisible(0, "top");
    }, 0);
  };

  const handlePageSizeChange = useCallback(
    (size: number) => {
      if (!pagination || !setPagination) return;

      onFilterReset();

      const newPagination = { ...pagination, pageSize: size, pageIndex: 0 };
      setPagination(newPagination);
      onPageChange?.(newPagination);
    },
    [pagination, setPagination, onPageChange]
  );

  const handleSelectionChanged = useCallback(() => {
    if (!gridApi) return;
    const selectedRows = gridApi.getSelectedRows();
    onSelectionChange?.(selectedRows);
  }, [gridApi, onSelectionChange]);

  return (
    <div className="board-wrap">
      <BoardToolbar
        totalCount={totalCount}
        insertCount={insertCount}
        duplicateCount={duplicateCount}
        timestamp={timestamp}
        pagination={pagination}
        onPageSizeChange={handlePageSizeChange}
        showDeleteButton={showDeleteButton}
        onDeleteClick={onDeleteClick}
      />

      <div className="ag-theme-alpine">
        <AgGridReact
          onGridReady={onGridReady}
          rowClassRules={rowClassRules}
          rowData={preparedRowData}
          columnDefs={colsWidth}
          defaultColDef={{ resizable: true }}
          rowSelection="multiple"
          suppressRowClickSelection={true}
          suppressMovableColumns={true}
          onColumnResized={handleColumnResized}
          onCellClicked={handleCellClicked}
          onCellDoubleClicked={handleCellDoubleClicked}
          onSelectionChanged={handleSelectionChanged}
          getRowId={(params) => String(params.data._rowId)}
          overlayLoadingTemplate={
            '<div className="mu-preloader-wrap"><div className="mu-preloader loder-dotted" /></div>'
          }
          overlayNoRowsTemplate="<span >데이터가 없습니다</span>"
          // popupParent={document.querySelector('body')} // 필터창이 그리드 덮는 이슈
        />
      </div>
      {pagination && (
        <Pagination
          currentPage={pagination.pageIndex}
          lastPageIndex={lastPageIndex}
          goToPage={goToPage}
        />
      )}
    </div>
  );
};

export default DataGrid;
