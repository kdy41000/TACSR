import { useCallback } from "react";
import { $axios } from "../../../api";
import { useGridData } from "../../../hooks/data-grid";
import { ApiRes, SortModelItem } from "../../../types";
import dayjs from "dayjs";
import { useModal } from "../../../hooks/modal";
import { useActionLogger } from "../../../hooks/action-logger";
import { TacsHistoryEqpList } from "../types/work-list-payload";

export const useEqpInfoModal = (data: any) => {
  const { alert } = useModal();
  const {
    isLoading,
    setIsLoading,
    resetGrid,
    rowData,
    setRowData,
    totalCount,
    setTotalCount,
    timestamp,
    setTimestamp,
    sorting,
    getGridParams,
    handleSelectionChange,
    handleSortChange,
  } = useGridData({
    initialPagination: null,
  });
  const { action } = useActionLogger();

  const fetchData = async (sort = sorting) => {
    const params: TacsHistoryEqpList = {
      ...getGridParams(sort),
      workId: data.workId,
      workStaDate: dayjs(data.workStaDateUi).format("YYYYMMDDHHmmss"),
      workEndDate: dayjs(data.workEndDateUi).format("YYYYMMDDHHmmss"),
      idx: data.idx,
    };
    action("list", params, async () => {
      try {
        setIsLoading(true);
        const res = await $axios.post<ApiRes>(
          "/workList/tacsHistoryEqpList",
          params
        );
        if (res && res.data.success) {
          setRowData(res.data.result.items);
          setTotalCount(res.data.result.totalCount);
          setTimestamp(res.data.result.timestamp);
        }
      } catch (error) {
        console.error(error);
      } finally {
        setIsLoading(false);
      }
    });
  };

  const handleServerSortChanged = useCallback(
    async (sortModel: SortModelItem[]) => {
      handleSortChange(sortModel);
    },
    [handleSortChange]
  );

  const handleReExport = async (payload: any) => {
    if (!payload) return;
    const param = {
      idx: payload.idx,
      sysIp: payload.expEmsIp,
      workId: payload.workId,
      workStaDate: dayjs(payload.workStaDate).format("YYYYMMDDHHmmss"),
    };

    action("reExport", param, async () => {
      const res = await $axios.post<ApiRes>(
        "/workList/tacsHistoryReExport",
        param
      );
      if (res.data.success) {
        alert(res.data.result.message);
      }
    });
  };

  return {
    isLoading,
    setIsLoading,
    resetGrid,
    rowData,
    setRowData,
    totalCount,
    setTotalCount,
    timestamp,
    setTimestamp,
    sorting,
    getGridParams,
    handleSelectionChange,
    handleSortChange,
    fetchData,
    handleServerSortChanged,
    handleReExport,
  };
};
