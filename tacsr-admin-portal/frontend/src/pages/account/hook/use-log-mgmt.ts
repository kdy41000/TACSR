import { useState, useCallback } from "react";
import { $axios } from "../../../api";
import dayjs from "dayjs";
import { useGridData } from "../../../hooks/data-grid";
import {
  ApiRes,
  DateRange,
  PaginationState,
  SortModelItem,
} from "../../../types";
import { getTodayRange } from "../../../utils";
import { useActionLogger } from "../../../hooks/action-logger";
import { useModal } from "../../../hooks/modal";
import { LogMgmtList } from "../types/account-payload";

export const useLogMgmt = () => {
  const [dateRange, setDateRange] = useState<DateRange>(() => getTodayRange());

  const [searchType, setSearchType] = useState<string | null>("id");
  const [searchValue, setSearchValue] = useState<string>("");
  const logDetailModal = useModal();
  const [logDetailData, setLogDetailData] = useState<any>();

  const { action } = useActionLogger();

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
    sorting,
    pagination,
    getGridParams,
    handleCellChange,
    handleSelectionChange,
    handleSortChange,
    handlePageChange,
  } = useGridData({ initialPagination: { pageIndex: 0, pageSize: 50 } });

  const fetchData = useCallback(
    async (sort = sorting, page = pagination) => {
      const params: LogMgmtList = {
        ...getGridParams(sort, page),
        searchType,
        searchValue,
        startDate: dayjs(dateRange.startDate).format("YYYYMMDDHHmmss"),
        endDate: dayjs(dateRange.endDate).format("YYYYMMDDHHmmss"),
      };

      action("list", params, async () => {
        try {
          setIsLoading(true);
          const response = await $axios.post<ApiRes>(
            "/account/logMgmtList",
            params
          );
          if (response.data.success) {
            setRowData(response.data.result.items);
            setTotalCount(response.data.result.totalCount);
            setTimestamp(response.data.result.timestamp);
          }
        } catch (error) {
          console.error(error);
        } finally {
          setIsLoading(false);
        }
      });
    },
    [
      dateRange,
      searchType,
      searchValue,
      sorting,
      pagination,
      getGridParams,
      setIsLoading,
      setRowData,
      setTotalCount,
      setTimestamp,
      action,
    ]
  );

  const handleSearch = useCallback(async () => {
    setResetGrid(true);
    await fetchData([], { pageIndex: 0, pageSize: 50 });
    setResetGrid(false);
  }, [fetchData, setResetGrid]);

  const handleServerSortChanged = useCallback(
    async (sortModel: SortModelItem[]) => {
      handleSortChange(sortModel);
      await fetchData(sortModel, pagination);
    },
    [handleSortChange, fetchData, pagination]
  );

  const handlePageChangeEvent = useCallback(
    async (page: PaginationState) => {
      handlePageChange(page);
      await fetchData(sorting, page);
    },
    [handlePageChange, fetchData, sorting]
  );

  const handleLogDetail = (payload: any) => {
    setLogDetailData(payload);
    logDetailModal.open();
  };

  return {
    dateRange,
    setDateRange,
    searchType,
    setSearchType,
    searchValue,
    setSearchValue,
    isLoading,
    rowData,
    totalCount,
    timestamp,
    resetGrid,
    pagination,
    sorting,
    handleCellChange,
    handleSelectionChange,
    handleServerSortChanged,
    handlePageChangeEvent,
    handlePageChange,
    handleSearch,
    logDetailModal,
    logDetailData,
    setLogDetailData,
    handleLogDetail,
  };
};
