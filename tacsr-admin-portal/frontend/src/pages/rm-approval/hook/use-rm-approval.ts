import { useState, useCallback, useEffect } from "react";
import { $axios } from "../../../api";
import { useGridData } from "../../../hooks/data-grid";
import { ApiRes, PaginationState, SortModelItem } from "../../../types";
import { useModal } from "../../../hooks/modal";
import { useCommonStore } from "../../../store";
import dayjs from "dayjs";
import { useActionLogger } from "../../../hooks/action-logger";
import { RmApprovalList, RmSend } from "../types/rm-approval-payload";

export const useRmApproval = () => {
  const { alert, confirm, confirmPassword } = useModal();
  const codeStore = useCommonStore();
  const [searchVendorId, setSearchVendorId] = useState<string | null>("");
  const [searchEqpCl, setSearchEqpCl] = useState<string>("");
  const [searchValue, setSearchValue] = useState<string>("");
  const [oprrId, setOprrId] = useState<string>("");
  const [oprrDisabled, setOprrDisabled] = useState<boolean>(false);
  const [rmTypeCd, setRmTypeCd] = useState<string | null>("");
  const [dateRange, setDateRange] = useState<{
    startDate: Date;
    endDate: Date;
  }>(() => {
    const now = new Date();
    const startOfToday = new Date(now);
    startOfToday.setHours(0, 0, 0, 0);

    const endOfNow = new Date(now);
    endOfNow.setSeconds(0, 0);

    return { startDate: startOfToday, endDate: endOfNow };
  });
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
    selectedRows,
    sorting,
    pagination,
    getGridParams,
    handleCellChange,
    handleSelectionChange,
    handleSortChange,
    handlePageChange,
  } = useGridData({ initialPagination: { pageIndex: 0, pageSize: 50 } });

  const fetchData = async (sort = sorting, page = pagination) => {
    const params: RmApprovalList = {
      ...getGridParams(sort, page),
      searchVendorId,
      searchEqpCl,
      searchValue,
      oprrId,
      rmTypeCd,
      startDate: dayjs(dateRange.startDate).format("YYYYMMDDHHmmss"),
      endDate: dayjs(dateRange.endDate).format("YYYYMMDDHHmmss"),
    };

    action("list", params, async () => {
      try {
        setIsLoading(true);
        const response = await $axios.post<ApiRes>(
          "/rmApproval/rmApprovalList",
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

  const handleSendRm = async (sendType: string) => {
    const jsonObj: RmSend = {
      rmTypCd: sendType as string,
      rmAprvList: { eqpInfo: [] } as any,
      rmOprrId: oprrId as string,
      rmAprvWorkStaDate: null as string | null,
      rmAprvWorkEndDate: null as string | null,
      passwd: "" as string,
    };

    if (sendType !== "R003") {
      selectedRows.forEach((row) => {
        jsonObj.rmAprvList.eqpInfo.push({
          eqpNm: row.eqpNm,
          eqpIp: row.repIpAddr,
        });
      });
    }

    const start = dayjs(dateRange.startDate);
    const end = dayjs(dateRange.endDate);

    if (start.isAfter(end)) {
      alert("RM 기간 범위가 잘못되었습니다.");
      return;
    }

    jsonObj.rmAprvWorkStaDate = dayjs(dateRange.startDate).format(
      "YYYYMMDDHHmm",
    );
    jsonObj.rmAprvWorkEndDate = dayjs(dateRange.endDate).format("YYYYMMDDHHmm");

    const passwd = await confirmPassword();
    if (!passwd) return;

    jsonObj.passwd = passwd;
    action("rmApproval", jsonObj, async () => {
      const res = await $axios.post<ApiRes>("/rmApproval/send", jsonObj);
      if (res?.data.success) {
        if (res?.data.result.resultStatusCode === 200) {
          alert("RM 승인 배포 성공");
        } else {
          alert(res?.data.result?.map.message);
        }
      } else {
        alert(res.data.message);
      }
    });
  };

  const handleRmApproval = async () => {
    if (rmTypeCd === "R001") {
      if (oprrId.trim() === "") {
        alert("작업자를 입력 해주세요.");
        return;
      }
      if (selectedRows.length === 0) {
        alert("장비를 지정해주세요.");
        return;
      }
    }
    if (rmTypeCd === "R002") {
      if (oprrId.trim() !== "") {
        alert("작업자를 제거해주세요.");
        return;
      }
      if (selectedRows.length === 0) {
        alert("장비를 지정해주세요.");
        return;
      }
    }
    if (rmTypeCd === "R003") {
      if (oprrId.trim() === "") {
        alert("작업자를 입력 해주세요.");
        return;
      }
      if (selectedRows.length > 0) {
        alert("선택된 장비를 선택해제 해주세요.");
        return;
      }
    }

    if (oprrId !== "" && selectedRows.length > 0) {
      const ok = await confirm(
        "해당 장비의 지정 작업자에게 RM 승인을 내리겠습니까?",
      );
      if (!ok) return;
      handleSendRm("R001");
    } else if (oprrId === "" && selectedRows.length > 0) {
      const ok = await confirm(
        "해당 장비의 모든 작업자에게 RM 승인을 내리겠습니까?",
      );
      if (!ok) return;
      handleSendRm("R002");
    } else if (oprrId !== "" && selectedRows.length === 0) {
      const ok = await confirm(
        `[ ${oprrId} ] 해당 작업자에게 모든 RM 승인을 내리겠습니까?`,
      );
      if (!ok) return;
      handleSendRm("R003");
    } else {
      alert("RM 승인할 장비 또는 작업자 ID를 입력해주세요.");
    }
  };

  useEffect(() => {
    const fetchCodes = async () => {
      await codeStore.fetchCodeList("RM_TYP_CD");
      await codeStore.fetchCodeList("VENDOR");
      await codeStore.fetchEqpClList();
      const rmTypCds = codeStore?.codes?.["RM_TYP_CD"] ?? [];
      if (rmTypCds.length > 0) setRmTypeCd(rmTypCds[0].value);
      handleSearch();
    };

    fetchCodes();
  }, [codeStore]);

  return {
    codeStore,
    searchVendorId,
    setSearchVendorId,
    searchEqpCl,
    setSearchEqpCl,
    searchValue,
    setSearchValue,
    oprrId,
    setOprrId,
    oprrDisabled,
    setOprrDisabled,
    rmTypeCd,
    setRmTypeCd,
    dateRange,
    setDateRange,
    rowData,
    selectedRows,
    resetGrid,
    timestamp,
    totalCount,
    isLoading,
    pagination,
    fetchData,
    handleSearch,
    handleServerSortChanged,
    handlePageChangeEvent,
    handlePageChange,
    handleCellChange,
    handleSelectionChange,
    handleRmApproval,
  };
};
