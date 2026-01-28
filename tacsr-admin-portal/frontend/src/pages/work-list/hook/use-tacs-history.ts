import { useState, useCallback, useEffect, useMemo } from "react";
import { $axios } from "../../../api";
import { useGridData } from "../../../hooks/data-grid";
import {
  ApiRes,
  DateRange,
  PaginationState,
  SelectboxOption,
  SortModelItem,
} from "../../../types";
import { useCommonStore, useLoadingStore } from "../../../store";
import dayjs from "dayjs";
import { downloadExcel, getEmsExpStatCds, getTodayRange } from "../../../utils";
import { useModal } from "../../../hooks/modal";
import { workDateType } from "../../../constants/constants";
import { useActionLogger } from "../../../hooks/action-logger";
import {
  DownloadExcelTacsHistory,
  TacsHistoryList,
} from "../types/work-list-payload";
import { useLocation } from "react-router-dom";

export const useTacsHistory = () => {
  const { alert } = useModal();
  const location = useLocation();
  const codeStore = useCommonStore();
  const { setLoading } = useLoadingStore();
  const [isCodeLoaded, setIsCodeLoaded] = useState(false);
  const isPopup = !!window.opener;
  const [isMessageReceived, setIsMessageReceived] = useState(false);
  const [searchDateType, setSearchDateType] = useState<string | null>(
    workDateType[0].value,
  );
  const [dateRange, setDateRange] = useState<DateRange>(() => getTodayRange());
  const [searchEmsExpStatCd, setSearchEmsExpStatCd] = useState<string | null>(
    "",
  );

  const domainOptions: SelectboxOption[] = useMemo(() => {
    const arr = codeStore.codes["DMN_DIV_CD"] || [];
    const removeValues = ["200000", "300000"];
    const filtered = arr.filter((opt) => !removeValues.includes(opt.value));
    const idx = arr.findIndex((opt) => opt.value === "200000");
    const newItem = { value: "105", label: "Core-장비" };
    if (idx >= 0) filtered.splice(idx, 0, newItem);
    else filtered.unshift(newItem);
    return filtered;
  }, [codeStore.codes]);

  const [searchDomainCd, setSearchDomainCd] = useState<string | null>("");
  const [searchWorkId, setSearchWorkId] = useState<string>("");
  const [searchWorkNm, setSearchWorkNm] = useState<string>("");

  const [eqpInfo, setEqpInfo] = useState<any>();
  const [cmdScriptInfo, setCmdScriptInfo] = useState<any>();
  const eqpInfoModal = useModal();
  const cmdScriptModal = useModal();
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

  const fetchData = async (sort = sorting, page = pagination) => {
    const start = dayjs(dateRange.startDate);
    const end = dayjs(dateRange.endDate);
    if (start.isAfter(end)) {
      alert("조회 범위가 잘못되었습니다.");
      return;
    }
    const params: TacsHistoryList = {
      ...getGridParams(sort, page),
      searchDateType,
      searchEmsExpStatCds:
        searchEmsExpStatCd != null
          ? getEmsExpStatCds(searchEmsExpStatCd)
          : null,
      searchDomainCd,
      searchWorkId,
      searchWorkNm,
      startDate: dayjs(dateRange.startDate).format("YYYYMMDDHHmmss"),
      endDate: dayjs(dateRange.endDate).format("YYYYMMDDHHmmss"),
    };

    action("list", params, async () => {
      try {
        setIsLoading(true);
        const response = await $axios.post<ApiRes>(
          "/workList/tacsHistoryList",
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
    await fetchData([], { pageIndex: 0, pageSize: 50 });
    setResetGrid(false);
  };

  const handleServerSortChanged = useCallback(
    async (sortModel: SortModelItem[]) => {
      handleSortChange(sortModel);
      await fetchData(sortModel, pagination);
    },
    [handleSortChange, pagination],
  );

  const handlePageChangeEvent = useCallback(
    async (page: PaginationState) => {
      handlePageChange(page);
      await fetchData(sorting, page);
    },
    [handlePageChange, sorting],
  );

  const handleRowClick = async (data: any) => {
    const payload = {
      ...data,
      workId: data.workId,
      workStaDate: dayjs(data.workStaDateUi).format("YYYYMMDDHHmmss"),
      workEndDate: dayjs(data.workEndDateUi).format("YYYYMMDDHHmmss"),
      idx: data.idx,
    };
    setEqpInfo(payload);
    eqpInfoModal.open();
  };

  const handleDataExcelDownload = useCallback(() => {
    const params: DownloadExcelTacsHistory = {
      searchDateType,
      searchEmsExpStatCds:
        searchEmsExpStatCd != null
          ? getEmsExpStatCds(searchEmsExpStatCd)
          : null,
      searchDomainCd,
      searchWorkId,
      searchWorkNm,
      startDate: dayjs(dateRange.startDate).format("YYYYMMDDHHmmss"),
      endDate: dayjs(dateRange.endDate).format("YYYYMMDDHHmmss"),
    };
    action("excel", params, async () => {
      downloadExcel("/workList/downloadExcelTacsHistory", params, setLoading)
        .then(() => console.log("다운로드 완료"))
        .catch(() => console.log("다운로드 실패"));
    });
  }, [
    searchDateType,
    searchEmsExpStatCd,
    searchDomainCd,
    searchWorkId,
    searchWorkNm,
    dateRange,
    setLoading,
  ]);

  const handleCmdScript = (flag: string, payload: string) => {
    setCmdScriptInfo({ flag, data: payload });
    cmdScriptModal.open();
  };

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
      if (event.data?.searchDomainCd)
        setSearchDomainCd(event.data.searchDomainCd);
      if (event.data?.searchDateType)
        setSearchDateType(event.data?.searchDateType);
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
    searchDateType,
    setSearchDateType,
    dateRange,
    setDateRange,
    searchEmsExpStatCd,
    setSearchEmsExpStatCd,
    domainOptions,
    searchDomainCd,
    setSearchDomainCd,
    searchWorkId,
    setSearchWorkId,
    searchWorkNm,
    setSearchWorkNm,
    eqpInfo,
    setEqpInfo,
    cmdScriptInfo,
    setCmdScriptInfo,
    eqpInfoModal,
    cmdScriptModal,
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
    setLoading,
    getGridParams,
    handleCellChange,
    handleSelectionChange,
    handleSortChange,
    handlePageChange,
    fetchData,
    handleSearch,
    handleServerSortChanged,
    handlePageChangeEvent,
    handleRowClick,
    handleDataExcelDownload,
    handleCmdScript,
  };
};
