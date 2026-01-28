import { useState, useCallback } from "react";
import { $axios } from "../../../api";
import { formatDateByType } from "../../../utils";
import { useGridData } from "../../../hooks/data-grid";
import { ApiRes, PaginationState, SortModelItem } from "../../../types";
import { useActionLogger } from "../../../hooks/action-logger";
import { StatisticsList } from "../types/account-payload";

export const useAccessStatistic = () => {
  const [dateType, setDateType] = useState<string | null>("hour");
  const [startDate, setStartDate] = useState<Date>(
    new Date(Date.now() - 3 * 60 * 60 * 1000)
  );
  const [endDate, setEndDate] = useState<Date>(new Date());
  const [searchType, setSearchType] = useState<string | null>("userId");
  const [searchValue, setSearchValue] = useState<string>("");

  const [chkUser, setChkUser] = useState<boolean>(true);
  const [chkMenu, setChkMenu] = useState<boolean>(true);
  const [chkIp, setChkIp] = useState<boolean>(true);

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
  const { action } = useActionLogger();

  const fetchData = useCallback(
    async (sort = sorting, page = pagination) => {
      const params: StatisticsList = {
        ...getGridParams(sort, page),
        dateType,
        startDate:
          dateType != null ? formatDateByType(startDate, dateType) : null,
        endDate: dateType != null ? formatDateByType(endDate, dateType) : null,
        searchType,
        searchValue,
        chkUser,
        chkMenu,
        chkIp,
      };
      action("list", params, async () => {
        try {
          setIsLoading(true);
          const response = await $axios.post<ApiRes>(
            "/account/statisticsList",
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
      dateType,
      startDate,
      endDate,
      searchType,
      searchValue,
      chkUser,
      chkMenu,
      chkIp,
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

  return {
    dateType,
    setDateType,
    startDate,
    setStartDate,
    endDate,
    setEndDate,
    searchType,
    setSearchType,
    searchValue,
    setSearchValue,
    chkUser,
    setChkUser,
    chkMenu,
    setChkMenu,
    chkIp,
    setChkIp,
    isLoading,
    rowData,
    totalCount,
    timestamp,
    resetGrid,
    pagination,
    handleCellChange,
    handleSelectionChange,
    handleServerSortChanged,
    handlePageChangeEvent,
    handlePageChange,
    handleSearch,
  };
};
