import { useState, useCallback, useEffect } from "react";
import { $axios } from "../../../api";
import { useGridData } from "../../../hooks/data-grid";
import { DateRange, PaginationState, SortModelItem } from "../../../types";
import { useModal } from "../../../hooks/modal";
import { useCommonStore, useLoadingStore } from "../../../store";
import dayjs from "dayjs";
import { downloadExcel, getTodayRange, toLocalDate } from "../../../utils";
import { useActionLogger } from "../../../hooks/action-logger";

export const useRmHistory = () => {
  const { alert, confirmPassword } = useModal();
  const codeStore = useCommonStore();
  const rmDetailModal = useModal();
  const rmEquipModal = useModal();
  const { setLoading } = useLoadingStore();
  const [isCodeLoaded, setIsCodeLoaded] = useState(false);
  const isPopup = !!window.opener;
  const [isMessageReceived, setIsMessageReceived] = useState(false);
  const [dateRange, setDateRange] = useState<DateRange>(() => getTodayRange());
  const [rmTypeCd, setRmTypeCd] = useState<string | null>("");
  const [rmStatus, setRmStatus] = useState<string | null>("");
  const [searchRmUnqId, setSearchRmUnqId] = useState<string>("");
  const [searchText, setSearchText] = useState<string>("");
  const [rmDetailData, setRmDetailData] = useState<any>();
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

    const params = {
      ...getGridParams(sort, page),
      rmTypeCd,
      rmStatus,
      searchRmUnqId,
      searchText,
      startDate: dayjs(dateRange.startDate).format("YYYYMMDDHHmmss"),
      endDate: dayjs(dateRange.endDate).format("YYYYMMDDHHmmss"),
    };

    action("list", params, async () => {
      try {
        setIsLoading(true);
        const response = await $axios.post("/rmApproval/rmHistoryList", params);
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
    [handleSortChange, pagination]
  );

  const handlePageChangeEvent = useCallback(
    async (page: PaginationState) => {
      handlePageChange(page);
      await fetchData(sorting, page);
    },
    [handlePageChange, sorting]
  );

  const handleRowClick = (data: any) => {
    const payload = {
      rmAprvDateUi: data.rmAprvDateUi,
      rmUnqId: data.rmUnqId,
      rmTypCd: data.rmTypCd,
      rmTypNm: data.rmTypNm,
      rmAprvId: data.rmAprvId,
      rmDateUi: data.rmDateUi,
      rmOprrId: null as string | null,
      rmAprvList: null as string | null,
      rmAprvWorkStaDate: data.rmAprvWorkStaDateUi,
      rmAprvWorkEndDate: data.rmAprvWorkEndDateUi,
    };

    if (data.rmTypCd === "R001") {
      payload.rmOprrId = data.rmOprrId == null ? "-" : data.rmOprrId;
      payload.rmAprvList = data.rmAprvList;
    } else if (data.rmTypeCd === "R002") {
      payload.rmOprrId = "-";
      payload.rmAprvList = data.rmAprvList;
    } else {
      payload.rmOprrId = data.rmOprrId == null ? "-" : data.rmOprrId;
      payload.rmAprvList = null;
    }

    setRmDetailData(payload);
    rmDetailModal.open();
  };

  const handleSendRm = async (sendType: string, editEndDate: Date) => {
    let parsedAprList: any[] = [];

    try {
      parsedAprList = JSON.parse(rmDetailData.rmAprvList);
    } catch (e: any) {
      console.warn(e);
    }

    const jsonObj = {
      rmUnqId: rmDetailData.rmUnqId as string,
      rmTypCd: sendType as string,
      rmAprvList: parsedAprList as any,
      rmOprrId: rmDetailData.rmOprrId as string,
      rmAprWorkStaDate: rmDetailData.rmAprvWorkStaDate as string | null,
      rmAprvWorkEndDate: dayjs(editEndDate).format(
        "YYYY-MM-DD HH:mm"
      ) as string,
      passwd: "" as string,
    };

    const passwd = await confirmPassword();
    if (!passwd) return;

    jsonObj.passwd = passwd;
    action("rmApproval", jsonObj, async () => {
      const res = await $axios.post("/rmApproval/send", jsonObj);
      if (res?.data.success) {
        if (res?.data.result.resultStatusCode === 200) {
          alert("RM승인이 정상 수행 되었습니다.");
        } else {
          alert(res?.data.result?.map.message);
        }
      } else {
        alert(res.data.message);
      }
    });
  };

  const handleRmReAprv = (editEndDate: Date) => {
    const rmAprvWorkStaDate = toLocalDate(rmDetailData.rmAprvWorkStaDate);
    const rmAprvWorkEndDate = toLocalDate(rmDetailData.rmAprvWorkEndDate);
    console.log("rmAprvWorkStaDate=>", rmAprvWorkStaDate);
    console.log("rmAprvWorkEndDate=>", rmAprvWorkEndDate);
    if (rmAprvWorkStaDate && editEndDate && rmAprvWorkEndDate) {
      if (rmAprvWorkStaDate >= editEndDate) {
        alert("RM 시작시간보다 작을 수 없습니다.");
        return;
      }
      if (new Date() > editEndDate) {
        alert("현재시간보다 작을수 없습니다.");
        return;
      }
      if (rmAprvWorkEndDate > editEndDate) {
        console.log("1");
        handleSendRm("R004", editEndDate);
      } else if (rmAprvWorkEndDate < editEndDate) {
        console.log("2");
        handleSendRm("R005", editEndDate);
      } else {
        alert("RM 승인 종료시간과 동일합니다.");
      }
    }
  };

  const handleRmTerm = () => {
    handleSendRm("R004", new Date());
  };

  const handleDataExcelDownload = async () => {
    const params = {
      rmTypeCd,
      rmStatus,
      searchRmUnqId,
      searchText,
      startDate: dayjs(dateRange.startDate).format("YYYYMMDDHHmmss"),
      endDate: dayjs(dateRange.endDate).format("YYYYMMDDHHmmss"),
    };
    action("excel", params, async () => {
      await downloadExcel(
        "/rmApproval/downloadExcelRmHistory",
        params,
        setLoading
      )
        .then(() => console.log("다운로드 완료"))
        .catch(() => console.log("다운로드 실패"));
    });
  };

  useEffect(() => {
    const fetchCodes = async () => {
      await codeStore.fetchCodeList("RM_TYP_CD");
      setIsCodeLoaded(true);
    };

    fetchCodes();
    if (!isPopup) return;
    setLoading(true);
    window.opener?.postMessage({ type: "READY" }, window.location.origin);

    const handleMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      if (event.data?.rmStatus) setRmStatus(event.data.rmStatus);
      if (event.data?.rmTypeCd) setRmTypeCd(event.data.rmTypeCd);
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
    if (isPopup && isMessageReceived) {
      handleSearch();
    }
  }, [isMessageReceived]);

  useEffect(() => {
    if (!isPopup && isCodeLoaded) {
      handleSearch();
    }
  }, [isCodeLoaded]);

  return {
    isCodeLoaded,
    setIsCodeLoaded,
    isPopup,
    codeStore,
    isMessageReceived,
    setIsMessageReceived,
    rmDetailModal,
    rmEquipModal,
    setLoading,
    dateRange,
    setDateRange,
    rmTypeCd,
    setRmTypeCd,
    rmStatus,
    setRmStatus,
    searchRmUnqId,
    setSearchRmUnqId,
    searchText,
    setSearchText,
    rmDetailData,
    setRmDetailData,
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
    handleSearch,
    handleServerSortChanged,
    handlePageChangeEvent,
    handleRowClick,
    handleRmReAprv,
    handleRmTerm,
    handleDataExcelDownload,
  };
};
