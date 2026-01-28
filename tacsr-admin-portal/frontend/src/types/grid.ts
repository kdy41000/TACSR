import { ColDef } from "ag-grid-community";

export type DataGridType = {
  totalCount: number;
  insertCount?: number;
  duplicateCount?: number;
  timestamp?: Date | null;

  rowData: any[];
  columnDefs: DataGridColDef[];
  resetGrid?: boolean;
  isLoading?: boolean;
  onServerSortChanged?: (sortModel: SortModelItem[]) => void;
  onRowClick?: (rowData: any) => void;
  onSelectionChange?: (selectedRows: any[]) => void;
  onCellDblClick?: (rowData: any) => void;

  pagination?: PaginationState | null;
  setPagination?: (pagination: PaginationState) => void;
  onPageChange?: (pagination: PaginationState) => void;

  showDeleteButton?: boolean;
  onDeleteClick?: () => void;

  autoColumnWidth?: boolean;
};

export type SortModelItem = {
  colId: string;
  sort: "asc" | "desc" | null;
};

export type PaginationState = {
  pageIndex: number;
  pageSize: number;
};

export type DataGridColDef = ColDef & {
  tooltip?: string | string[];
};

export type ColInfo = {
  colId: string;
  field?: string;
  headerName: string;
};

export type GridPayload = {
  sortModel?: any[];
  pageSize?: number;
  startIndex?: number;
  endIndex?: number;
};
