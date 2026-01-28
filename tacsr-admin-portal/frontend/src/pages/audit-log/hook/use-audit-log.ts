import { useCallback, useState, useEffect, useMemo } from "react";
import { $axios } from "../../../api";
import dayjs from "dayjs";
import { useGridData } from "../../../hooks/data-grid";
import { downloadExcel, getTodayRange } from "../../../utils";
import { useCommonStore, useLoadingStore } from "../../../store";
import { useModal } from "../../../hooks/modal";
import { useActionLogger } from "../../../hooks/action-logger";
import { auditDateType } from "../../../constants/constants";
import { ApiRes, DateRange } from "../../../types";
import {
  AuditLogList,
  DownloadExcelAuditLog,
} from "../types/audit-log-payload";

export const useAuditLog = () => {
  const auditLogDetailModal = useModal();

  const { setLoading } = useLoadingStore();
  const { action } = useActionLogger();
  const codeStore = useCommonStore();

  const [searchDateType, setSearchDateType] = useState<string | null>(
    auditDateType[0].value
  );
  const [dateRange, setDateRange] = useState<DateRange>(() => getTodayRange());

  const [eventType, setEventType] = useState<string | null>("");
  const [domainType, setDomainType] = useState<string | null>("");
  const [emsType, setEmsType] = useState<string | null>("");
  const [emsOrEquipIp, setEmsOrEquipIp] = useState<string>("");
  const [workUserId, setWorkUserId] = useState<string>("");
  const [workId, setWorkId] = useState<string>("");
  const [auditLogDetailData, setAuditLogDetailData] = useState<any>();

  const [codeData, setCodeData] = useState<{
    domainTypes: any[];
    eventTypes: any[];
    emsTypes: any[];
    isLoaded: boolean;
  }>({
    domainTypes: [],
    eventTypes: [],
    emsTypes: [],
    isLoaded: false,
  });

  useEffect(() => {
    const fetchCodes = async () => {
      await codeStore.fetchCodeList("EVNT_TYP_CD");
      const filteredEventTypes =
        codeStore.codes["EVNT_TYP_CD"]?.filter(
          (item: any) =>
            !["4", "5", "6", "301"].includes(item.value || item.code)
        ) || [];

      await codeStore.fetchCodeList("DMN_DIV_CD");
      const domainTypes = codeStore.codes["DMN_DIV_CD"] || [];

      await codeStore.fetchCodeList("SYSTEM_TYPE");
      const emsTypes = codeStore.codes["SYSTEM_TYPE"] || [];

      setCodeData({
        eventTypes: filteredEventTypes,
        domainTypes: domainTypes,
        emsTypes: emsTypes,
        isLoaded: true,
      });
      handleSearch();
    };
    fetchCodes();
  }, [codeStore]);

  const optionDomainType = useMemo(
    () => codeData.domainTypes,
    [codeData.domainTypes]
  );
  const optionEventType = useMemo(
    () => codeData.eventTypes,
    [codeData.eventTypes]
  );
  const optionEmsType = useMemo(() => codeData.emsTypes, [codeData.emsTypes]);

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
      const params: AuditLogList = {
        ...getGridParams(sort, page),
        searchDateType,
        startDate: dayjs(dateRange.startDate).format("YYYYMMDDHHmmss"),
        endDate: dayjs(dateRange.endDate).format("YYYYMMDDHHmmss"),
        eventType,
        domainType,
        emsType,
        emsOrEquipIp,
        workUserId,
        workId,
      };

      action("list", params, async () => {
        try {
          setIsLoading(true);
          const response = await $axios.post<ApiRes>(
            "/auditLog/auditLogList",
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
      searchDateType,
      dateRange,
      eventType,
      domainType,
      emsType,
      emsOrEquipIp,
      workUserId,
      workId,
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
    await fetchData(sorting, { pageIndex: 0, pageSize: 50 });
    setResetGrid(false);
  }, [fetchData, setResetGrid, sorting]);

  const handleDataExcelDownload = useCallback(() => {
    const params: DownloadExcelAuditLog = {
      searchDateType,
      startDate: dayjs(dateRange.startDate).format("YYYYMMDDHHmmss"),
      endDate: dayjs(dateRange.endDate).format("YYYYMMDDHHmmss"),
      eventType,
      domainType,
      emsType,
      emsOrEquipIp,
      workUserId,
      workId,
    };
    action("excel", params, async () => {
      downloadExcel("/auditLog/downloadExcelAuditLog", params, setLoading)
        .then(() => console.log("다운로드 완료"))
        .catch(() => console.log("다운로드 실패"));
    });
  }, [
    searchDateType,
    dateRange,
    eventType,
    domainType,
    emsType,
    emsOrEquipIp,
    workUserId,
    workId,
    setLoading,
    action,
  ]);

  const handleRowClick = (data: any) => {
    setAuditLogDetailData({ ...data });
    auditLogDetailModal.open();
  };

  return {
    searchDateType,
    setSearchDateType,
    dateRange,
    setDateRange,
    eventType,
    setEventType,
    domainType,
    setDomainType,
    emsType,
    setEmsType,
    emsOrEquipIp,
    setEmsOrEquipIp,
    workUserId,
    setWorkUserId,
    workId,
    setWorkId,
    auditLogDetailData,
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
    handleDataExcelDownload,
    handleSortChange,
    handlePageChange,
    handleRowClick,
    auditLogDetailModal,
    optionDomainType,
    optionEventType,
    optionEmsType,
  };
};
