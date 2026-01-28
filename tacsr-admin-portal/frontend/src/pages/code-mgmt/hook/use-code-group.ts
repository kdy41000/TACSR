import { useState, useCallback } from "react";
import { $axios } from "../../../api";
import { useGridData } from "../../../hooks/data-grid";
import { useModal } from "../../../hooks/modal";
import { useCommonStore } from "../../../store";
import { useActionLogger } from "../../../hooks/action-logger";
import {
  CodeGroupMgmtCreate,
  CodeGroupMgmtDelete,
  CodeGroupMgmtList,
  CodeGroupMgmtModify,
} from "../types/code-mgmt-payload";
import { ApiRes } from "../../../types";

export const useCodeGroup = () => {
  const { alert, confirm, confirmDelete } = useModal();
  const { action } = useActionLogger();
  const codeStore = useCommonStore();
  const codeGroupModifyModal = useModal();
  const codeGroupCreateModal = useModal();
  const [searchCdGrpId, setSearchCdGrpId] = useState<string | null>("");
  const [searchUseYn, setSearchUseYn] = useState<string | null>("Y");
  const [modifyData, setModifyData] = useState<any>();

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
      const params: CodeGroupMgmtList = {
        ...getGridParams(sort, page),
        ...(searchCdGrpId ? { searchCdGrpId } : {}),
        searchUseYn,
      };
      action("list", params, async () => {
        try {
          setIsLoading(true);
          const response = await $axios.post<ApiRes>(
            "/codeMgmt/codeGroupMgmtList",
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
      searchCdGrpId,
      searchUseYn,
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

  const handleOpenCreateModal = useCallback(() => {
    codeGroupCreateModal.open();
  }, [codeGroupCreateModal]);

  const handleOnCreate = useCallback(
    async (payload: CodeGroupMgmtCreate) => {
      action("insert", payload, async () => {
        const response = await $axios.post<ApiRes>(
          "/codeMgmt/codeGroupMgmtCreate",
          payload,
        );
        if (response.data.success) {
          if (response.data.result === -100) {
            alert("코드그룹명이 이미 존재합니다.");
          } else if (response.data.result === 200) {
            alert("등록 되었습니다.");
            codeGroupCreateModal.close();
            fetchData();
            codeStore.fetchCodeGroupList();
          } else {
            alert("오류가 발생하였습니다.");
          }
        } else {
          alert("오류가 발생하였습니다.");
        }
      });
    },
    [action, codeStore, alert, codeGroupCreateModal, fetchData],
  );

  const handleOpenModifyModal = useCallback(
    (payload: any) => {
      const param = {
        cdGrpId: payload.cdGrpId,
        grpNm: payload.grpNm,
        grpDesc: payload.grpDesc,
      };
      setModifyData(param);
      codeGroupModifyModal.open();
    },
    [codeGroupModifyModal],
  );

  const handleOnModify = useCallback(
    async (payload: CodeGroupMgmtModify) => {
      action("update", payload, async () => {
        const response = await $axios.post<ApiRes>(
          "/codeMgmt/codeGroupMgmtModify",
          payload,
        );
        if (response.data.success && response.data.result) {
          alert("수정 되었습니다.");
          codeGroupModifyModal.close();
          fetchData();
        } else {
          alert("오류가 발생하였습니다.");
        }
      });
    },
    [action, alert, codeGroupModifyModal, fetchData],
  );

  const handleDelete = useCallback(
    async (payload: any) => {
      const params: CodeGroupMgmtDelete = {
        cdGrpId: payload.cdGrpId,
      };
      const res = await $axios.post<ApiRes>(
        "/codeMgmt/codeGroupWithCodeCount",
        params,
      );
      if (res.data.success && res.data.result > 0) {
        const ok = await confirm(
          `해당 코드그룹의 코드${res.data.result}건이 같이 삭제됩니다.`,
        );
        if (!ok) return;
      }

      const delStr = `${payload?.grpDesc}(${payload.grpNm})`;
      const ok = await confirmDelete(delStr);
      if (!ok) return;
      action("update", payload, async () => {
        const response = await $axios.post<ApiRes>(
          "/codeMgmt/codeGroupMgmtDelete",
          params,
        );
        if (response.data.success && response.data.result) {
          alert("사용여부 상태가 N으로 변경되었습니다.");
          fetchData();
        } else {
          alert("오류가 발생하였습니다.");
        }
      });
    },
    [action, confirm, confirmDelete, alert, fetchData],
  );

  const handleRestore = useCallback(
    async (payload: any) => {
      const params: CodeGroupMgmtDelete = {
        cdGrpId: payload.cdGrpId,
      };
      const ok = await confirm(
        `해당 코드그룹을 원복하시겠습니까?\n(${payload.grpNm})`,
      );
      if (!ok) return;
      action("update", payload, async () => {
        const response = await $axios.post<ApiRes>(
          "/codeMgmt/codeGroupMgmtRestore",
          params,
        );
        if (response.data.success && response.data.result) {
          alert("사용여부 상태가 Y로 변경되었습니다.");
          fetchData();
        } else {
          alert("오류가 발생하였습니다.");
        }
      });
    },
    [action, confirm, alert, fetchData],
  );

  return {
    codeStore,
    searchCdGrpId,
    setSearchCdGrpId,
    searchUseYn,
    setSearchUseYn,
    isLoading,
    rowData,
    totalCount,
    timestamp,
    resetGrid,
    pagination,
    sorting,
    handleCellChange,
    handleSelectionChange,
    fetchData,
    handleSearch,
    handleOpenCreateModal,
    handleOnCreate,
    codeGroupCreateModal,
    handleOpenModifyModal,
    handleOnModify,
    handleDelete,
    handleRestore,
    handleSortChange,
    handlePageChange,
    modifyData,
    codeGroupModifyModal,
  };
};
