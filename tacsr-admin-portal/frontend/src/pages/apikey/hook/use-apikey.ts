import { useState, useCallback, useEffect } from "react";
import { $axios } from "../../../api";
import { useGridData } from "../../../hooks/data-grid";
import { useModal } from "../../../hooks/modal";
import { downloadExcel, getTodayRange } from "../../../utils";
import { useActionLogger } from "../../../hooks/action-logger";
import dayjs from "dayjs";
import { useLoadingStore } from "../../../store";
import { ApikeyInfo } from "../types/apikey-info";
import { ApiRes, DateRange } from "../../../types";
import {
  ActiveYnUpdate,
  ApiKeyCreate,
  ApiKeyDelete,
  ApiKeyList,
  DownloadExcelApiKeyList,
  TtlExpDtmUpdate,
} from "../types/apikey-payload";

export const useApiKey = () => {
  const { alert, confirm, confirmDelete } = useModal();
  const { setLoading } = useLoadingStore();
  const { action } = useActionLogger();
  const modifyModal = useModal();
  const apiKeyModal = useModal();
  const [dateRange, setDateRange] = useState<DateRange>(() => getTodayRange());
  const [searchDateAll, setSearchDateAll] = useState<boolean>(false);
  const [searchEqpEmsNm, setSearchEqpEmsNm] = useState<string>("");
  const [searchEmsIp, setSearchEmsIp] = useState<string>("");
  const [searchActiveYn, setSearchActiveYn] = useState<string | null>("");
  const [searchDelYn, setSearchDelYn] = useState<string | null>("N");
  const [modifyData, setModifyData] = useState<any>();
  const [apiKeyInfo, setApiKeyInfo] = useState<ApikeyInfo[]>([]);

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
      const start = dayjs(dateRange.startDate);
      const end = dayjs(dateRange.endDate);

      if (!searchDateAll) {
        if (start.isAfter(end)) {
          alert("조회 범위가 잘못되었습니다.");
          return;
        }
      }
      const params: ApiKeyList = {
        ...getGridParams(sort, page),
        startDate: dayjs(dateRange.startDate).format("YYYYMMDDHHmm"),
        endDate: dayjs(dateRange.endDate)
          .add(1, "minute")
          .format("YYYYMMDDHHmm"),
        searchDateAll,
        searchEqpEmsNm,
        searchEmsIp,
        searchActiveYn,
        searchDelYn,
      };
      action("list", params, async () => {
        try {
          setIsLoading(true);
          const response = await $axios.post<ApiRes>(
            "/apiKey/apiKeyList",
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
    },
    [
      action,
      alert,
      dateRange,
      searchDateAll,
      searchEqpEmsNm,
      searchEmsIp,
      searchActiveYn,
      searchDelYn,
      sorting,
      pagination,
      getGridParams,
      setIsLoading,
      setRowData,
      setTotalCount,
      setTimestamp,
    ],
  );

  const handleDataExcelDownload = useCallback(() => {
    const start = dayjs(dateRange.startDate);
    const end = dayjs(dateRange.endDate);

    if (!searchDateAll) {
      if (start.isAfter(end)) {
        alert("조회 범위가 잘못되었습니다.");
        return;
      }
    }
    const params: DownloadExcelApiKeyList = {
      startDate: dayjs(dateRange.startDate).format("YYYYMMDDHHmm"),
      endDate: dayjs(dateRange.endDate).add(1, "minute").format("YYYYMMDDHHmm"),
      searchDateAll,
      searchEqpEmsNm,
      searchEmsIp,
      searchActiveYn,
      searchDelYn,
    };
    action("excel", params, async () => {
      downloadExcel("/apiKey/downloadExcelApiKeyList", params, setLoading)
        .then(() => console.log("다운로드 완료"))
        .catch(() => console.log("다운로드 실패"));
    });
  }, [
    dateRange,
    searchDateAll,
    searchEqpEmsNm,
    searchEmsIp,
    searchActiveYn,
    searchDelYn,
    setLoading,
    action,
    alert,
  ]);

  const handleSearch = useCallback(async () => {
    setResetGrid(true);
    await fetchData(sorting, { pageIndex: 0, pageSize: 50 });
    setResetGrid(false);
  }, [fetchData, setResetGrid, sorting]);

  const handleActiveYnChange = useCallback(
    (
      rowId: string,
      columnId: string,
      value: any,
      rowIdKey: string = "eqpId",
    ) => {
      setRowData((prev) => {
        const newData = prev.map((r) => {
          return r[rowIdKey] === rowId ? { ...r, [columnId]: value } : r;
        });
        const newCurRow = newData.find((r) => r[rowIdKey] === rowId);
        const updateActiveYn = async (param: ActiveYnUpdate) => {
          const response = await $axios.post<ApiRes>(
            "/apiKey/activeYnUpdate",
            param,
          );
          if (response.data.success && response.data.result) {
            alert("활성화 상태가 변경 되었습니다.");
            fetchData();
          } else {
            alert("오류가 발생하였습니다.");
          }
        };
        const params = { mgrId: String(newCurRow.mgrId), activeYn: value };
        action("update", params, async () => {
          updateActiveYn(params);
        });
        return newData;
      });
    },
    [setRowData, alert, fetchData, action],
  );

  const handleOpenApiKeyModal = useCallback(
    (data: any) => {
      setApiKeyInfo([
        {
          apiKey: data.apiKey,
          ttlExpDtm: data.ttlExpDtm,
          activeYn: data.activeYn,
          delYn: data.delYn,
        },
      ]);
      apiKeyModal.open();
    },
    [apiKeyModal],
  );

  const handleOpenModifyModal = useCallback(
    (payload?: any) => {
      if (payload) {
        setModifyData(payload);
      } else {
        setModifyData(null);
      }
      modifyModal.open();
    },
    [modifyModal],
  );

  const handelOnModify = useCallback(
    async (payload: any) => {
      const param: TtlExpDtmUpdate = {
        mgrId: payload.mgrId,
        ttlExpDtm: payload.ttlExpDtm,
      };
      action("update", param, async () => {
        const response = await $axios.post<ApiRes>(
          "/apiKey/ttlExpDtmUpdate",
          param,
        );
        if (response.data.success && response.data.result) {
          alert("수정 되었습니다.");
          fetchData();
          modifyModal.close();
        } else {
          alert("오류가 발생하였습니다.");
        }
      });
    },
    [action, alert, fetchData, modifyModal],
  );

  const handelOnCreate = useCallback(
    async (payload: ApiKeyCreate) => {
      action("insert", payload, async () => {
        const response = await $axios.post<ApiRes>(
          "/apiKey/apiKeyCreate",
          payload,
        );
        if (response.data.success) {
          if (response.data.result === -100) {
            alert("API Key는 2개까지 생성 가능 합니다.");
          } else if (response.data.result === 200) {
            alert("저장 되었습니다.");
            fetchData();
            modifyModal.close();
          } else {
            alert("오류가 발생하였습니다.");
          }
        } else {
          alert("오류가 발생하였습니다.");
        }
      });
    },
    [action, alert, fetchData, modifyModal],
  );

  const handelModify = useCallback(
    async (param: any) => {
      const status = param.status;
      delete param.status;
      if (status === "C") handelOnCreate(param);
      else handelOnModify(param);
    },
    [handelOnCreate, handelOnModify],
  );

  const handleDelete = useCallback(
    async (payload: any) => {
      const ok = await confirmDelete(`${payload.eqpEmsNm}(${payload.emsIp})`);
      if (!ok) return;
      const params: ApiKeyDelete = {
        mgrId: String(payload.mgrId),
      };
      action("update", params, async () => {
        const response = await $axios.post<ApiRes>(
          "/apiKey/apiKeyDelete",
          params,
        );
        if (response.data.success && response.data.result) {
          alert("삭제 상태가 Y로 변경되었습니다.");
          fetchData();
        } else {
          alert("오류가 발생하였습니다.");
        }
      });
    },
    [action, confirmDelete, alert, fetchData],
  );

  const handleRestore = useCallback(
    async (payload: any) => {
      const ok = await confirm(
        `해당 API Key를 원복하시겠습니까?\n(${payload.eqpEmsNm} / ${payload.emsIp})`,
      );
      if (!ok) return;
      const params: ApiKeyDelete = {
        mgrId: String(payload.mgrId),
      };
      action("update", params, async () => {
        const response = await $axios.post<ApiRes>(
          "/apiKey/apiKeyRestore",
          params,
        );
        if (response.data.success && response.data.result) {
          alert("삭제 상태가 N으로 변경되었습니다.");
          fetchData();
        } else {
          alert("오류가 발생하였습니다.");
        }
      });
    },
    [action, confirm, alert, fetchData],
  );

  useEffect(() => {
    handleSearch();
  }, []);

  return {
    dateRange,
    setDateRange,
    searchDateAll,
    setSearchDateAll,
    searchEqpEmsNm,
    setSearchEqpEmsNm,
    searchEmsIp,
    setSearchEmsIp,
    searchActiveYn,
    setSearchActiveYn,
    searchDelYn,
    setSearchDelYn,
    modifyModal,
    apiKeyModal,
    rowData,
    resetGrid,
    timestamp,
    totalCount,
    isLoading,
    pagination,
    sorting,
    fetchData,
    handleSearch,
    handleDataExcelDownload,
    handleOpenModifyModal,
    modifyData,
    handleDelete,
    handleRestore,
    handleSortChange,
    handlePageChange,
    handleSelectionChange,
    handleActiveYnChange,
    handleCellChange,
    handelModify,
    handleOpenApiKeyModal,
    apiKeyInfo,
  };
};
