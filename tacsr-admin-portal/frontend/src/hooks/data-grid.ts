import { useCallback, useEffect, useRef, useState } from "react";
import { PaginationState, SortModelItem } from "../types";
import { camelToSnakeCase } from "../utils";

interface UseGridDataProps {
  initialPagination?: PaginationState | null;
}

export const useGridData = ({
  initialPagination = { pageIndex: 0, pageSize: 50 },
}: UseGridDataProps = {}) => {
  const [rowData, setRowData] = useState<any[]>([]);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [timestamp, setTimestamp] = useState<Date | null>(null);
  const [selectedRows, setSelectedRows] = useState<any[]>([]);
  const [sorting, setSorting] = useState<SortModelItem[]>([]);
  const [pagination, setPagination] = useState<PaginationState | null>(
    initialPagination
  );
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [resetGrid, setResetGrid] = useState<boolean>(false);

  const prevTotalCountRef = useRef<number | null>(null);

  const getGridParams = (
    sort?: SortModelItem[],
    page?: PaginationState | null
  ) => {
    const appliedSort = sort ?? sorting;
    const appliedPage = page ?? pagination;

    const mappedSort = appliedSort.map((item) => ({
      colId: camelToSnakeCase(item.colId),
      sort: item.sort,
    }));

    if (!appliedPage) {
      return { sortModel: mappedSort };
    }

    const startIndex = appliedPage.pageIndex * appliedPage.pageSize;
    const endIndex = startIndex + appliedPage.pageSize - 1;

    return {
      sortModel: mappedSort,
      pageSize: appliedPage.pageSize,
      startIndex,
      endIndex,
    };
  };

  const handleCellChange = useCallback(
    (rowId: string, columnId: string, value: any, rowIdKey: string = "id") => {
      setRowData((prev) => {
        const newData = prev.map((r) =>
          r[rowIdKey] === rowId ? { ...r, [columnId]: value } : r
        );
        setSelectedRows((prevSelected) =>
          prevSelected.map(
            (row) => newData.find((r) => r[rowIdKey] === row[rowIdKey]) || row
          )
        );
        return newData;
      });
    },
    [setRowData, setSelectedRows]
  );

  const handleSelectionChange = (rows: any[]) => setSelectedRows(rows);
  const handleSortChange = (sortModel: SortModelItem[]) =>
    setSorting(sortModel);
  const handlePageChange = (page: PaginationState) => setPagination(page);

  useEffect(() => {
    if (!pagination) return;

    if (
      prevTotalCountRef.current !== null &&
      totalCount >= prevTotalCountRef.current
    ) {
      prevTotalCountRef.current = totalCount;
      return;
    }

    prevTotalCountRef.current = totalCount;

    const lastPageIndex = Math.max(
      Math.ceil(totalCount / pagination.pageSize) - 1,
      0
    );

    if (pagination.pageIndex > lastPageIndex) {
      setPagination((prev) =>
        prev ? { ...prev, pageIndex: lastPageIndex } : prev
      );
    }
  }, [totalCount, pagination?.pageSize]);

  return {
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
    setSelectedRows,
    sorting,
    pagination,
    getGridParams,
    handleCellChange,
    handleSelectionChange,
    handleSortChange,
    handlePageChange,
  };
};
