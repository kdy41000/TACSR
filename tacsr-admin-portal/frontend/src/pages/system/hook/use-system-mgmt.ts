import { useCallback, useState } from "react";
import { $axios } from "../../../api";
import { useActionLogger } from "../../../hooks/action-logger";
import { useGridData } from "../../../hooks/data-grid";
import { useModal } from "../../../hooks/modal";
import { useCommonStore, useLoadingStore } from "../../../store";
import { downloadExcel } from "../../../utils";
import { ApikeyInfo } from "../../apikey/types/apikey-info";
import {
  DeleteKey,
  DownloadExcelSystemList,
  MakeKey,
  SystemList,
  UpdateExpFuncUseYn,
} from "../types/system-payload";
import { ApiRes } from "../../../types";

export const useSystemMgmt = () => {
  const { alert, confirm, confirmDelete } = useModal();
  const { action } = useActionLogger();
  const { setLoading } = useLoadingStore();
  const codeStore = useCommonStore();
  const queueNmModal = useModal();
  const historyModal = useModal();
  const modifyModal = useModal();
  const apiKeyModal = useModal();
  const [searchEqpClId, setSearchEqpClId] = useState<string>("");
  const [searchMtsoId, setSearchMtsoId] = useState<string | null>("");
  const [searchEqpInfo, setSearchEqpInfo] = useState<string>("");
  const [searchConnYn, setSearchConnYn] = useState<string | null>("");
  const [searchExpFuncUseYn, setSearchExpFuncUseYn] = useState<string | null>(
    "",
  );
  const [queueData, setQueueData] = useState<any>();
  const [historyData, setHistoryData] = useState<any>();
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
      const params: SystemList = {
        ...getGridParams(sort, page),
        searchMtsoId,
        searchEqpClId,
        searchEqpInfo,
        searchConnYn,
        searchExpFuncUseYn,
      };
      action("list", params, async () => {
        try {
          setIsLoading(true);
          const response = await $axios.post<ApiRes>(
            "/system/systemList",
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
      searchMtsoId,
      searchEqpClId,
      searchEqpInfo,
      searchConnYn,
      searchExpFuncUseYn,
      sorting,
      pagination,
      getGridParams,
      setIsLoading,
      setRowData,
      setTotalCount,
      setTimestamp,
    ],
  );

  const handleSearch = useCallback(async () => {
    setResetGrid(true);
    await fetchData(sorting, { pageIndex: 0, pageSize: 50 });
    setResetGrid(false);
  }, [fetchData, setResetGrid, sorting]);

  const handleDataExcelDownload = useCallback(() => {
    const params: DownloadExcelSystemList = {
      searchMtsoId,
      searchEqpClId,
      searchEqpInfo,
      searchConnYn,
    };
    action("excel", params, async () => {
      downloadExcel("/system/downloadExcelSystemList", params, setLoading)
        .then(() => console.log("다운로드 완료"))
        .catch(() => console.log("다운로드 실패"));
    });
  }, [
    searchMtsoId,
    searchEqpClId,
    searchEqpInfo,
    searchConnYn,
    action,
    setLoading,
  ]);

  const handleCellDblClick = useCallback(
    (row: any) => {
      setHistoryData({ eqpId: row.eqpId, repIpAddr: row.repIpAddr });
      historyModal.open();
    },
    [historyModal],
  );

  const handleExpFuncUseYnChange = useCallback(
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
        const updateExpFuncUseYn = async (param: UpdateExpFuncUseYn) => {
          const response = await $axios.post<ApiRes>(
            "/system/updateExpFuncUseYn",
            param,
          );
          if (response.data.success && response.data.result) {
            alert("작업전송 상태가 변경 되었습니다.");
            fetchData();
          } else {
            alert("오류가 발생하였습니다.");
          }
        };
        const params = { eqpId: newCurRow.eqpId, expFuncUseYn: value };
        action("update", params, async () => {
          updateExpFuncUseYn(params);
        });
        return newData;
      });
    },
    [setRowData, alert, action, fetchData],
  );

  const handleOpenQueueModal = useCallback(
    (payload: any) => {
      setQueueData(payload);
      queueNmModal.open();
    },
    [queueNmModal],
  );

  const handleOnMakeKey = useCallback(
    async (payload: any) => {
      const ok = await confirm(
        `[${payload.repIpAddr}] 연동키 발급 시점 부터 작업, RM 정보는 연동 됩니다.`,
      );
      if (!ok) return;
      const params: MakeKey = {
        eqpId: payload.eqpId,
        repIpAddr: payload.repIpAddr,
      };
      action("insert", params, async () => {
        const response = await $axios.post<ApiRes>("/system/makeKey", params);
        if (response.data.success && response.data.result) {
          alert("발급 되었습니다.");
          fetchData();
        } else {
          alert("오류가 발생하였습니다.");
        }
      });
    },
    [action, confirm, alert, fetchData],
  );

  const handleDelete = useCallback(
    async (payload: any) => {
      const ok = await confirmDelete(
        `[${payload.eqpId}]${payload.eqpNm}(${payload.repIpAddr})`,
      );
      if (!ok) return;
      const params: DeleteKey = {
        eqpId: payload.eqpId,
        workMqNm: payload.workMqNm,
        realMqNm: payload.realMqNm,
      };
      action("delete", params, async () => {
        const response = await $axios.post<ApiRes>("/system/deleteKey", params);
        if (response.data.success && response.data.result) {
          alert(
            "Queue, DB 삭제처리 / API키 비활성화 상태변경이 완료되었습니다.",
          );
          fetchData();
        } else {
          alert("오류가 발생하였습니다.");
        }
      });
    },
    [action, confirmDelete, alert, fetchData],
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

  const handelOnCreate = useCallback(
    async (payload: any) => {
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

  const handleModify = useCallback(
    async (param: any) => {
      const status = param.status;
      delete param.status;
      if (status === "C") handelOnCreate(param);
    },
    [handelOnCreate],
  );

  const handleOpenApiKeyModal = useCallback(
    (data: string) => {
      let parsed: ApikeyInfo[] = [];
      try {
        parsed = JSON.parse(data);
      } catch (e) {
        console.error("JSON parse error:", e);
        return;
      }
      setApiKeyInfo(parsed);
      apiKeyModal.open();
    },
    [apiKeyModal],
  );

  return {
    codeStore,
    searchMtsoId,
    setSearchMtsoId,
    searchEqpClId,
    setSearchEqpClId,
    searchEqpInfo,
    setSearchEqpInfo,
    searchConnYn,
    setSearchConnYn,
    searchExpFuncUseYn,
    setSearchExpFuncUseYn,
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
    handleCellDblClick,
    historyModal,
    historyData,
    queueNmModal,
    handleOpenQueueModal,
    queueData,
    handleOnMakeKey,
    handleDelete,
    handleSortChange,
    handlePageChange,
    handleSelectionChange,
    handleCellChange,
    handleExpFuncUseYnChange,
    modifyModal,
    modifyData,
    handleOpenModifyModal,
    handleModify,
    apiKeyModal,
    apiKeyInfo,
    handleOpenApiKeyModal,
  };
};
