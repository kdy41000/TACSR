import { useState, useCallback, useEffect } from "react";
import { $axios } from "../../../api";
import { useGridData } from "../../../hooks/data-grid";
import { ApiRes, DateRange, SortModelItem } from "../../../types";
import { useCommonStore, useLoadingStore } from "../../../store";
import dayjs from "dayjs";
import { downloadExcel, getEmsExpStatCds, getTodayRange } from "../../../utils";
import { useModal } from "../../../hooks/modal";
import { useActionLogger } from "../../../hooks/action-logger";
import {
  DownloadExcelTangoHistory,
  TangoHistoryList,
} from "../types/work-list-payload";
import { useLocation } from "react-router-dom";

export const useTangoHistory = () => {
  const { alert } = useModal();
  const location = useLocation();
  const codeStore = useCommonStore();
  const { setLoading } = useLoadingStore();
  const [isCodeLoaded, setIsCodeLoaded] = useState(false);
  const isPopup = !!window.opener;
  const [isMessageReceived, setIsMessageReceived] = useState(false);
  const [dateRange, setDateRange] = useState<DateRange>(() => getTodayRange());
  const [searchEmsExpStatCd, setSearchEmsExpStatCd] = useState<string | null>(
    "",
  );
  const [searchDomainCd, setSearchDomainCd] = useState<string | null>("");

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
    getGridParams,
    handleSelectionChange,
    handleSortChange,
  } = useGridData({ initialPagination: null });
  const { action } = useActionLogger();

  const fetchData = async (sort = sorting) => {
    const start = dayjs(dateRange.startDate);
    const end = dayjs(dateRange.endDate);
    if (start.isAfter(end)) {
      alert("조회 범위가 잘못되었습니다.");
      return;
    }
    const params: TangoHistoryList = {
      ...getGridParams(sort),
      searchEmsExpStatCds:
        searchEmsExpStatCd != null
          ? getEmsExpStatCds(searchEmsExpStatCd)
          : null,
      searchDomainCd,
      startDate: dayjs(dateRange.startDate).format("YYYYMMDDHHmm"),
      endDate: dayjs(dateRange.endDate).format("YYYYMMDDHHmm"),
    };

    action("list", params, async () => {
      try {
        setIsLoading(true);
        const response = await $axios.post<ApiRes>(
          "/workList/tangoHistoryList",
          params,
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
  };

  const handleSearch = async () => {
    setResetGrid(true);
    await fetchData([]);
    setResetGrid(false);
  };

  const handleDataExcelDownload = async () => {
    const params: DownloadExcelTangoHistory = {
      searchEmsExpStatCds:
        searchEmsExpStatCd != null
          ? getEmsExpStatCds(searchEmsExpStatCd)
          : null,
      searchDomainCd,
      startDate: dayjs(dateRange.startDate).format("YYYYMMDDHHmm"),
      endDate: dayjs(dateRange.endDate).format("YYYYMMDDHHmm"),
    };

    action("excel", params, async () => {
      await downloadExcel(
        "/workList/downloadExcelTangoHistory",
        params,
        setLoading,
      )
        .then(() => console.log("다운로드 완료"))
        .catch(() => console.log("다운로드 실패"));
    });
  };

  const handleServerSortChanged = useCallback(
    async (sortModel: SortModelItem[]) => {
      handleSortChange(sortModel);
      await fetchData(sortModel);
    },
    [handleSortChange],
  );

  useEffect(() => {
    const fetchCodes = async () => {
      await codeStore.fetchCodeList("DMN_DIV_CD");
      await codeStore.fetchCodeList("VENDOR");
      setIsCodeLoaded(true);
    };

    fetchCodes();
  }, [codeStore]);

  useEffect(() => {
    if (!isPopup) return;
    window.opener?.postMessage({ type: "READY" }, window.location.origin);

    const handleMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      if (event.data?.searchEmsExpStatCd)
        setSearchEmsExpStatCd(event.data.searchEmsExpStatCd);

      if (event.data.startDate && event.data.endDate)
        setDateRange({
          startDate: dayjs(event.data.startDate, "YYYYMMDDHHmmss").toDate(),
          endDate: dayjs(event.data.endDate, "YYYYMMDDHHmmss").toDate(),
        });
      setLoading(false);
      setIsMessageReceived(true);
    };

    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, []);

  useEffect(() => {
    if (!isPopup) return;
    handleSearch();
  }, [isMessageReceived, location.pathname]);

  useEffect(() => {
    if (!isPopup && isCodeLoaded) {
      handleSearch();
    }
  }, [isCodeLoaded]);

  return {
    isCodeLoaded,
    setIsCodeLoaded,
    isPopup,
    isMessageReceived,
    setIsMessageReceived,
    codeStore,
    dateRange,
    setDateRange,
    searchEmsExpStatCd,
    setSearchEmsExpStatCd,
    searchDomainCd,
    setSearchDomainCd,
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
    setLoading,
    getGridParams,
    handleSelectionChange,
    handleSortChange,
    handleServerSortChanged,
    handleDataExcelDownload,
    handleSearch,
  };
};
