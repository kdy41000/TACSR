import { useState, useCallback } from "react";
import { $axios } from "../../../api";
import { useGridData } from "../../../hooks/data-grid";
import { downloadExcel } from "../../../utils";
import { useCommonStore, useLoadingStore } from "../../../store";
import { useModal } from "../../../hooks/modal";
import { useActionLogger } from "../../../hooks/action-logger";
import {
  AccountMgmtDelete,
  AccountMgmtList,
  AccountMgmtModify,
  DownloadExcelAccountMgmt,
  InitLoginFailCnt,
} from "../types/account-payload";
import { ApiRes } from "../../../types";

export const useAccountMgmt = () => {
  const { alert, confirm, confirmDelete } = useModal();
  const codeStore = useCommonStore();
  const authModifyModal = useModal();
  const { setLoading } = useLoadingStore();
  const [modifyData, setModifyData] = useState<any>();
  const [userLevel, setUserLevel] = useState<string | null>("");
  const [searchOrgNm, setSearchOrgNm] = useState<string>("");
  const [searchType, setSearchType] = useState<string | null>("id");
  const [searchValue, setSearchValue] = useState<string>("");
  const [passYn, setPassYn] = useState<string | null>("");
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

  const fetchData = useCallback(
    async (sort = sorting, page = pagination) => {
      const params: AccountMgmtList = {
        ...getGridParams(sort, page),
        userLevel,
        searchOrgNm,
        searchType,
        searchValue,
        passYn,
      };

      action("list", params, async () => {
        try {
          setIsLoading(true);
          const response = await $axios.post<ApiRes>(
            "/account/accountMgmtList",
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
      userLevel,
      searchOrgNm,
      searchType,
      searchValue,
      passYn,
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

  const handleInitFailCnt = useCallback(
    async (userId: string) => {
      const ok = await confirm(
        `${userId} 해당 아이디 로그인 실패 횟수를 초기화 하시겠습니까?`
      );
      if (!ok) return;
      const params: InitLoginFailCnt = {
        userId,
        loginFailCnt: 0,
      };
      action("update", params, async () => {
        const response = await $axios.post<ApiRes>(
          "/account/initLoginFailCnt",
          params
        );
        if (response.data.success && response.data.result) {
          alert("초기화 하였습니다.");
          fetchData();
        } else {
          alert("오류가 발생하였습니다.");
        }
      });
    },
    [confirm, alert, fetchData, action]
  );

  const handleOpenModifyModal = useCallback(
    (payload: any) => {
      const param = {
        userId: payload.userId,
        userName: payload.userName,
        orgName: payload.orgName,
        tacsAuth: payload.tacsAuth,
      };
      setModifyData(param);
      authModifyModal.open();
    },
    [authModifyModal]
  );

  const handleOnModify = useCallback(
    async (payload: AccountMgmtModify) => {
      action("update", payload, async () => {
        const response = await $axios.post<ApiRes>(
          "/account/accountMgmtModify",
          payload
        );
        if (response.data.success && response.data.result) {
          alert("수정 되었습니다.");
          authModifyModal.close();
          fetchData();
        } else {
          alert("오류가 발생하였습니다.");
        }
      });
    },
    [alert, authModifyModal, fetchData, action]
  );

  const handleDelete = useCallback(
    async (userId: string) => {
      const ok = await confirmDelete(userId);
      if (!ok) return;
      const params: AccountMgmtDelete = { userId };
      action("delete", params, async () => {
        const response = await $axios.post<ApiRes>(
          "/account/accountMgmtDelete",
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
    [confirmDelete, alert, fetchData, action]
  );

  const handleDataExcelDownload = useCallback(() => {
    const params: DownloadExcelAccountMgmt = {
      userLevel,
      searchOrgNm,
      searchType,
      searchValue,
      passYn,
    };
    action("excel", params, async () => {
      downloadExcel("/account/downloadExcelAccountMgmt", params, setLoading)
        .then(() => console.log("다운로드 완료"))
        .catch(() => console.log("다운로드 실패"));
    });
  }, [
    userLevel,
    searchOrgNm,
    searchType,
    searchValue,
    passYn,
    setLoading,
    action,
  ]);

  return {
    codeStore,
    userLevel,
    setUserLevel,
    searchOrgNm,
    setSearchOrgNm,
    searchType,
    setSearchType,
    searchValue,
    setSearchValue,
    passYn,
    setPassYn,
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
    handleInitFailCnt,
    handleOpenModifyModal,
    handleOnModify,
    handleDelete,
    handleDataExcelDownload,
    handleSortChange,
    handlePageChange,
    modifyData,
    authModifyModal,
  };
};
