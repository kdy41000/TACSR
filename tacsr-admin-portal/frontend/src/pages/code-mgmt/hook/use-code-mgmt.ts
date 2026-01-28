import { useCallback, useState } from "react";
import { $axios } from "../../../api";
import { useActionLogger } from "../../../hooks/action-logger";
import { useGridData } from "../../../hooks/data-grid";
import { useModal } from "../../../hooks/modal";
import { useCommonStore } from "../../../store";
import {
  CodeMgmtCdIdModify,
  CodeMgmtCreate,
  CodeMgmtDelete,
  CodeMgmtList,
  CodeMgmtModify,
} from "../types/code-mgmt-payload";
import { ApiRes } from "../../../types";

export const useCode = () => {
  const { alert, confirm, confirmDelete } = useModal();
  const { action } = useActionLogger();
  const codeStore = useCommonStore();
  const codeCreateModal = useModal();
  const cdIdModifyModal = useModal();
  const [searchCdGrpId, setSearchCdGrpId] = useState<string | null>("");
  const [searchCdId, setSearchCdId] = useState<string>("");
  const [searchCdValue, setSearchCdValue] = useState<string>("");
  const [searchUseYn, setSearchUseYn] = useState<string | null>("Y");
  const [cdIdModifyData, setCdIdModifyData] = useState<any>();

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
    selectedRows,
    sorting,
    pagination,
    getGridParams,
    handleSelectionChange,
    handleSortChange,
    handlePageChange,
  } = useGridData({ initialPagination: { pageIndex: 0, pageSize: 50 } });

  const fetchData = useCallback(
    async (sort = sorting, page = pagination) => {
      const params = {
        ...getGridParams(sort, page),
        ...(searchCdGrpId ? { searchCdGrpId } : {}),
        searchCdId,
        searchCdValue,
        searchUseYn,
      };
      action("list", params, async () => {
        try {
          setIsLoading(true);
          const response = await $axios.post<ApiRes>(
            "/codeMgmt/codeMgmtList",
            params as CodeMgmtList,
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
      searchCdId,
      searchCdValue,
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

  const handleCellChange = useCallback(
    (
      gridApi: any,
      rowId: string,
      columnId: string,
      value: any,
      rowIdKey: string = "id",
    ) => {
      const itemsToUpdate: Record<string, any>[] = [];
      gridApi.forEachNodeAfterFilterAndSort(function (rowNode: any) {
        const data = rowNode.data;
        if (data[rowIdKey] === rowId) {
          data[columnId] = value;
        }
        itemsToUpdate.push(data);
      });
      gridApi.applyTransaction({
        update: itemsToUpdate,
      });
    },
    [],
  );

  const handleOpenCreateModal = useCallback(() => {
    codeCreateModal.open();
  }, [codeCreateModal]);

  const handleOnCreate = useCallback(
    async (payload: any) => {
      action("insert", payload, async () => {
        const response = await $axios.post<ApiRes>(
          "/codeMgmt/codeMgmtCreate",
          payload as CodeMgmtCreate,
        );
        if (response.data.success) {
          if (response.data.result === 200) {
            alert("등록 되었습니다.");
            codeCreateModal.close();
            fetchData();
            codeStore.fetchCodeGroupList();
          } else if (response.data.result === -100) {
            alert("중복되는 코드ID가 존재합니다");
          } else {
            alert("오류가 발생하였습니다.");
          }
        } else {
          alert("오류가 발생하였습니다.");
        }
      });
    },
    [action, codeStore, alert, codeCreateModal, fetchData],
  );

  const handleOpenCdIdModifyModal = useCallback(
    (payload: any) => {
      setCdIdModifyData(payload);
      cdIdModifyModal.open();
    },
    [cdIdModifyModal],
  );

  const onCdIdModify = useCallback(
    async (payload: any) => {
      action("update", payload, async () => {
        const response = await $axios.post<ApiRes>(
          "/codeMgmt/codeMgmtCdIdModify",
          payload as CodeMgmtCdIdModify,
        );
        if (response.data.success) {
          if (response.data.result === 200) {
            alert("수정 되었습니다.");
            fetchData();
            cdIdModifyModal.close();
          } else if (response.data.result === -100) {
            alert("중복되는 코드ID가 존재합니다.");
          } else {
            alert("오류가 발생하였습니다.");
          }
        } else {
          alert("오류가 발생하였습니다.");
        }
      });
    },
    [action, cdIdModifyModal, fetchData, alert],
  );

  const handleModify = useCallback(async () => {
    if (!selectedRows || selectedRows.length === 0) {
      alert("수정 대상 데이터를 선택해주세요");
      return;
    }
    const params = {
      codeList: selectedRows,
    };
    action("update", params, async () => {
      const response = await $axios.post<ApiRes>(
        "/codeMgmt/codeMgmtModify",
        params as CodeMgmtModify,
      );
      if (response.data.success) {
        if (response.data.result === 200) {
          alert("수정 되었습니다.");
          fetchData();
        } else if (response.data.result === -100) {
          alert("조회 순서를 확인해 주세요.");
        } else {
          alert("오류가 발생하였습니다.");
        }
      } else {
        alert("오류가 발생하였습니다.");
      }
    });
  }, [action, selectedRows, alert, fetchData]);

  const handleDelete = useCallback(
    async (payload: any) => {
      const ok = await confirmDelete(`${payload?.cdValue}(${payload.cdId})`);
      if (!ok) return;
      const params: CodeMgmtDelete = {
        cdGrpId: payload.cdGrpId,
        cdId: payload.cdId,
      };
      action("update", params, async () => {
        const response = await $axios.post<ApiRes>(
          "/codeMgmt/codeMgmtDelete",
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
    [action, confirmDelete, alert, fetchData],
  );

  const handleRestore = useCallback(
    async (payload: any) => {
      console.log("payload=>", payload);
      const ok = await confirm(
        `해당 코드값을 원복하시겠습니까?\n(${payload.grpNm} / ${payload.cdValue})`,
      );
      if (!ok) return;
      const params: CodeMgmtDelete = {
        cdGrpId: payload.cdGrpId,
        cdId: payload.cdId,
      };
      action("update", params, async () => {
        const response = await $axios.post<ApiRes>(
          "/codeMgmt/codeMgmtRestore",
          params,
        );
        if (response.data.success) {
          if (response.data.result === 200) {
            alert("사용여부 상태가 Y로 변경되었습니다.");
            fetchData();
          } else if (response.data.result === -100) {
            alert(
              `해당 코드값의 코드그룹이 비활성화 상태입니다.\n(${payload.grpNm} / ${payload.cdValue})`,
            );
          } else {
            alert("오류가 발생하였습니다.");
          }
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
    searchCdId,
    setSearchCdId,
    searchCdValue,
    setSearchCdValue,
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
    codeCreateModal,
    handleModify,
    handleDelete,
    handleRestore,
    handleSortChange,
    handlePageChange,
    cdIdModifyModal,
    onCdIdModify,
    cdIdModifyData,
    handleOpenCdIdModifyModal,
  };
};
