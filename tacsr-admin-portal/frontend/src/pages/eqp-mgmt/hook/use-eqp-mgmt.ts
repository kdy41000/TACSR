import { useCallback, useState } from "react";
import { $axios } from "../../../api";
import { useActionLogger } from "../../../hooks/action-logger";
import { useGridData } from "../../../hooks/data-grid";
import { useModal } from "../../../hooks/modal";
import { useCommonStore, useLoadingStore } from "../../../store";
import { downloadExcel } from "../../../utils";
import {
  CheckIp,
  DownloadExcelEqpList,
  EqpList,
  EqpMgmtDelete,
  EqpMgmtPayload,
} from "../types/eqp-mgmt-payload";
import { ApiRes } from "../../../types";

export const useEqpMgmt = () => {
  const { alert, confirmDelete } = useModal();
  const { action } = useActionLogger();
  const { setLoading } = useLoadingStore();
  const codeStore = useCommonStore();
  const eqpModifyModal = useModal();
  const parentEqpModal = useModal();
  const dupIpModal = useModal();
  const [searchEqpClId, setSearchEqpClId] = useState<string>("");
  const [searchMtsoId, setSearchMtsoId] = useState<string | null>("");
  const [searchEqpNm, setSearchEqpNm] = useState<string>("");
  const [searchRepIpAddr, setSearchRepIpAddr] = useState<string>("");
  const [modifyData, setModifyData] = useState<any>();
  const [selectedParentEqpData, setSelectedParentEqpData] = useState<any>();
  const [dupIpListData, setDupIpListData] = useState<any>();
  const [saveData, setSaveData] = useState<any>();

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
      const params: EqpList = {
        ...getGridParams(sort, page),
        searchMtsoId,
        searchEqpClId,
        searchEqpNm,
        searchRepIpAddr,
      };
      action("list", params, async () => {
        try {
          setIsLoading(true);
          const response = await $axios.post<ApiRes>(
            "/eqpMgmt/eqpList",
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
      action,
      searchMtsoId,
      searchEqpClId,
      searchEqpNm,
      searchRepIpAddr,
      sorting,
      pagination,
      getGridParams,
      setIsLoading,
      setRowData,
      setTotalCount,
      setTimestamp,
    ]
  );

  const handleSearch = useCallback(async () => {
    setResetGrid(true);
    await fetchData(sorting, { pageIndex: 0, pageSize: 50 });
    setResetGrid(false);
  }, [fetchData, setResetGrid, sorting]);

  const handleDataExcelDownload = useCallback(() => {
    const params: DownloadExcelEqpList = {
      searchMtsoId,
      searchEqpClId,
      searchEqpNm,
      searchRepIpAddr,
    };
    action("excel", params, async () => {
      downloadExcel("/eqpMgmt/downloadExcelEqpList", params, setLoading)
        .then(() => console.log("다운로드 완료"))
        .catch(() => console.log("다운로드 실패"));
    });
  }, [
    searchMtsoId,
    searchEqpClId,
    searchEqpNm,
    searchRepIpAddr,
    action,
    setLoading,
  ]);

  const handleOpenModifyModal = useCallback(
    (payload?: any) => {
      if (payload) {
        setModifyData(payload);
      } else {
        setModifyData(null);
      }
      eqpModifyModal.open();
    },
    [eqpModifyModal]
  );

  const handleOpenParentEqpModal = useCallback(() => {
    parentEqpModal.open();
  }, [parentEqpModal]);

  const handleOnParentEqpSelected = useCallback(
    (payload: any) => {
      setSelectedParentEqpData({ ...payload });
      parentEqpModal.close();
    },
    [parentEqpModal]
  );
  const handelOnModify = useCallback(
    async (param: EqpMgmtPayload) => {
      action("update", param, async () => {
        const response = await $axios.post<ApiRes>(
          "/eqpMgmt/eqpMgmtModify",
          param
        );
        if (response.data.success && response.data.result) {
          alert("수정 되었습니다.");
          fetchData();
          eqpModifyModal.close();
        } else {
          alert("오류가 발생하였습니다.");
        }
      });
    },
    [action, alert, fetchData, eqpModifyModal]
  );

  const handelOnCreate = useCallback(
    async (param: EqpMgmtPayload) => {
      action("insert", param, async () => {
        const response = await $axios.post<ApiRes>(
          "/eqpMgmt/eqpMgmtCreate",
          param
        );
        if (response.data.success && response.data.result) {
          alert("저장 되었습니다.");
          fetchData();
          eqpModifyModal.close();
        } else {
          alert("오류가 발생하였습니다.");
        }
      });
    },
    [action, alert, fetchData, eqpModifyModal]
  );

  const handleOnContinueSave = useCallback(() => {
    dupIpModal.close();
    if (saveData.status === "U") return handelOnModify(saveData);
    else return handelOnCreate(saveData);
  }, [dupIpModal, saveData, handelOnModify, handelOnCreate]);

  const handleOnSave = useCallback(
    async (payload: any) => {
      const param: CheckIp = {
        eqpId: payload.eqpId || "",
        repIpAddr: payload.repIpAddr,
        repIpAddr1: payload.repIpAddr1,
        repIpAddr2: payload.repIpAddr2,
        repIpAddr3: payload.repIpAddr3,
        repIpAddr4: payload.repIpAddr4,
        repIpAddr5: payload.repIpAddr5,
      };
      action("list", param, async () => {
        const response = await $axios.post<ApiRes>("/eqpMgmt/checkIp", param);
        if (response.data.success) {
          if (response.data.result.validation) {
            alert(
              `${response.data.result.validation} : IP 가 유효하지 않습니다.`
            );
          } else if (
            response.data.result.eqpList &&
            response.data.result.eqpList.length > 0
          ) {
            setSaveData(payload);
            setDupIpListData(response.data.result.eqpList);
            dupIpModal.open();
          } else {
            if (payload.status === "U") return handelOnModify(payload);
            else return handelOnCreate(payload);
          }
        } else {
          alert("오류가 발생하였습니다.");
        }
      });
    },
    [dupIpModal, action, alert, handelOnCreate, handelOnModify]
  );

  const handleDelete = useCallback(
    async (payload: any) => {
      const ok = await confirmDelete(
        `[${payload.eqpId}]${payload.eqpNm}(${payload.repIpAddr})`
      );
      if (!ok) return;
      const params: EqpMgmtDelete = {
        eqpId: payload.eqpId,
      };
      action("delete", params, async () => {
        const response = await $axios.post<ApiRes>(
          "/eqpMgmt/eqpMgmtDelete",
          params
        );
        if (response.data.success && response.data.result) {
          alert("삭제 되었습니다.");
          fetchData();
        } else {
          alert("오류가 발생하였습니다.");
        }
      });
    },
    [action, confirmDelete, alert, fetchData]
  );

  return {
    codeStore,
    searchMtsoId,
    setSearchMtsoId,
    searchEqpClId,
    setSearchEqpClId,
    searchEqpNm,
    setSearchEqpNm,
    searchRepIpAddr,
    setSearchRepIpAddr,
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
    handleOnSave,
    handleOnContinueSave,
    eqpModifyModal,
    parentEqpModal,
    dupIpModal,
    handleOpenParentEqpModal,
    handleOnParentEqpSelected,
    selectedParentEqpData,
    modifyData,
    handleDelete,
    handleSortChange,
    handlePageChange,
    handleSelectionChange,
    handleCellChange,
    dupIpListData,
  };
};
