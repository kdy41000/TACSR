import { useCallback, useState, useMemo, useRef, useEffect } from "react";
import { useModal } from "../../../hooks/modal";
import { useGridData } from "../../../hooks/data-grid";
import { $axios } from "../../../api";
import { useActionLogger } from "../../../hooks/action-logger";
import { CommandMonitoringList } from "../types/monitoring-payload";
import { ApiRes } from "../../../types";

interface SelectedDevice {
  id: string;
  name: string;
  value?: any;
  group?: string;
}

export const useMonitoring = () => {
  const searchDeviceModal = useModal();
  const { alert } = useModal();
  const { action } = useActionLogger();

  const abortControllerRef = useRef<AbortController | null>(null);

  const [equipmentGroup, setEquipmentGroup] = useState<string>("");
  const [equipmentName, setEquipmentName] = useState<string>("");
  const [userName, setUserName] = useState<string>("");
  const [selectedDevices, setSelectedDevices] = useState<SelectedDevice[]>([]);

  const equipmentGroupDisplayText = useMemo(() => {
    if (selectedDevices.length === 0) {
      return equipmentGroup;
    } else if (selectedDevices.length === 1) {
      return selectedDevices[0].name;
    } else {
      return `${selectedDevices[0].name} 외 ${selectedDevices.length - 1}건`;
    }
  }, [selectedDevices, equipmentGroup]);

  const [autoRefresh, setAutoRefresh] = useState<{
    tenSeconds: boolean;
    twentySeconds: boolean;
    thirtySeconds: boolean;
    sixtySeconds: boolean;
  }>({
    tenSeconds: false,
    twentySeconds: false,
    thirtySeconds: true,
    sixtySeconds: false,
  });

  const [searchCondition, setSearchCondition] = useState<{
    timeQuery: boolean;
    countQuery: boolean;
  }>({
    timeQuery: true,
    countQuery: false,
  });

  const [timeValue, setTimeValue] = useState<string>("10");
  const [countValue, setCountValue] = useState<string>("100");
  const [isMonitoring, setIsMonitoring] = useState<boolean>(false);

  const {
    isLoading: secureGWLoading,
    setIsLoading: setSecureGWLoading,
    rowData: secureGWData,
    setRowData: setSecureGWData,
    totalCount: secureGWTotalCount,
    setTotalCount: setSecureGWTotalCount,
    timestamp: secureGWTimestamp,
    setTimestamp: setSecureGWTimestamp,
  } = useGridData({ initialPagination: { pageIndex: 0, pageSize: 50 } });

  const {
    isLoading: emsLoading,
    setIsLoading: setEmsLoading,
    rowData: emsData,
    setRowData: setEmsData,
    totalCount: emsTotalCount,
    setTotalCount: setEmsTotalCount,
    timestamp: emsTimestamp,
    setTimestamp: setEmsTimestamp,
  } = useGridData({ initialPagination: { pageIndex: 0, pageSize: 50 } });

  const getSearchTimeValue = useCallback(() => {
    return timeValue;
  }, [timeValue]);

  const getSearchCountValue = useCallback(() => {
    return countValue;
  }, [countValue]);

  const getAutoRefreshInterval = useCallback(() => {
    if (autoRefresh.tenSeconds) return "10";
    if (autoRefresh.twentySeconds) return "20";
    if (autoRefresh.thirtySeconds) return "30";
    if (autoRefresh.sixtySeconds) return "60";
    return "30";
  }, [autoRefresh]);

  const fetchMonitoringData = useCallback(
    async (forceMonitoringMode: boolean = false) => {
      const deviceList = selectedDevices.map((device) => ({
        key: device.id,
        id: device.value || device.id,
        name: device.name,
        group: device.group || "",
      }));

      const params: CommandMonitoringList = {
        deviceList: deviceList,
        commandUser: userName,
        equipName: equipmentName,
        searchType: searchCondition.timeQuery ? "time" : "count",
        searchTime: getSearchTimeValue(),
        rowPerPage: searchCondition.countQuery ? getSearchCountValue() : "0",
        interval: getAutoRefreshInterval(),
        isMonitoring: forceMonitoringMode || isMonitoring,
      };

      action("list", params, async () => {
        try {
          setSecureGWLoading(true);
          setEmsLoading(true);

          if (abortControllerRef.current) {
            abortControllerRef.current.abort();
          }

          abortControllerRef.current = new AbortController();

          const response = await $axios.post<ApiRes>(
            "/monitoring/commandMonitoringList",
            params,
            { signal: abortControllerRef.current.signal }
          );

          if (response.data.success) {
            const result = response.data.result;

            setSecureGWData(result.secureGwCommandList || []);
            setSecureGWTotalCount(result.secureGwCommandList?.length || 0);
            setSecureGWTimestamp(new Date());

            setEmsData(result.emsCommandList || []);
            setEmsTotalCount(result.emsCommandList?.length || 0);
            setEmsTimestamp(new Date());
          } else {
            const { status, errorCode, message } = response.data;
            if (
              status === 429 &&
              errorCode === "REAL_TIME_REFRESH_LIMIT_EXCEEDED"
            ) {
              handleMonitoringErrorRef.current?.("RATE_LIMIT", message);
            } else {
              handleMonitoringErrorRef.current?.("API_ERROR", message);
            }
          }
        } catch (error) {
          if (error instanceof Error && error.name === "AbortError") {
            console.log("API 요청이 취소되었습니다.");
            return;
          }

          console.error("모니터링 데이터 조회 실패:", error);
          let errorMessage =
            "모니터링 데이터 조회 중 네트워크 오류가 발생했습니다.";
          if (error instanceof Error) {
            errorMessage += `\n${error.message}`;
          }

          handleMonitoringErrorRef.current?.("NETWORK_ERROR", errorMessage);

          setSecureGWData([]);
          setSecureGWTotalCount(0);
          setSecureGWTimestamp(new Date());
          setEmsData([]);
          setEmsTotalCount(0);
          setEmsTimestamp(new Date());
        } finally {
          setSecureGWLoading(false);
          setEmsLoading(false);
        }
      }).catch((actionError) => {
        console.error("Action logger 에러:", actionError);
        handleMonitoringErrorRef.current?.(
          "NETWORK_ERROR",
          "API 접근 중 시스템 오류가 발생했습니다."
        );

        setSecureGWLoading(false);
        setEmsLoading(false);
        setSecureGWData([]);
        setSecureGWTotalCount(0);
        setSecureGWTimestamp(new Date());
        setEmsData([]);
        setEmsTotalCount(0);
        setEmsTimestamp(new Date());
      });
    },
    [
      selectedDevices,
      userName,
      equipmentName,
      searchCondition,
      getSearchTimeValue,
      getSearchCountValue,
      getAutoRefreshInterval,
      isMonitoring,
      action,
      setSecureGWLoading,
      setSecureGWData,
      setSecureGWTotalCount,
      setSecureGWTimestamp,
      setEmsLoading,
      setEmsData,
      setEmsTotalCount,
      setEmsTimestamp,
    ]
  );

  const fetchMonitoringDataRef = useRef(fetchMonitoringData);
  fetchMonitoringDataRef.current = fetchMonitoringData;

  const handleMonitoringErrorRef = useRef<
    | ((
        errorType: "RATE_LIMIT" | "API_ERROR" | "NETWORK_ERROR",
        message: string
      ) => void)
    | null
  >(null);

  const handleSearch = useCallback(async () => {
    await fetchMonitoringDataRef.current();
  }, []);

  const handleAutoRefreshChange = useCallback(
    (field: keyof typeof autoRefresh, checked: boolean) => {
      setAutoRefresh(() => {
        const newState = {
          tenSeconds: false,
          twentySeconds: false,
          thirtySeconds: false,
          sixtySeconds: false,
        };
        newState[field] = checked;
        return newState;
      });
    },
    []
  );

  const handleSearchConditionChange = useCallback(
    (field: keyof typeof searchCondition, checked: boolean) => {
      setSearchCondition(() => {
        if (field === "timeQuery") {
          return { timeQuery: checked, countQuery: !checked };
        } else {
          return { timeQuery: !checked, countQuery: checked };
        }
      });
    },
    []
  );

  const handleStartMonitoring = useCallback(() => {
    setIsMonitoring(true);
    fetchMonitoringDataRef.current(true);

    const interval = parseInt(getAutoRefreshInterval()) * 1000;
    const timer = setInterval(() => {
      fetchMonitoringDataRef.current();
    }, interval);

    (window as any).monitoringTimer = timer;
  }, [getAutoRefreshInterval]);

  const handleStopMonitoring = useCallback(() => {
    setIsMonitoring(false);

    if ((window as any).monitoringTimer) {
      clearInterval((window as any).monitoringTimer);
      delete (window as any).monitoringTimer;
    }

    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
  }, []);

  const handleMonitoringError = useCallback(
    (
      errorType: "RATE_LIMIT" | "API_ERROR" | "NETWORK_ERROR",
      message: string
    ) => {
      if (!isMonitoring) {
        alert(message);
        return;
      }

      if (errorType === "RATE_LIMIT") {
        const currentInterval = getAutoRefreshInterval();

        if (currentInterval === "10") {
          setAutoRefresh({
            tenSeconds: false,
            twentySeconds: false,
            thirtySeconds: true,
            sixtySeconds: false,
          });

          if ((window as any).monitoringTimer) {
            clearInterval((window as any).monitoringTimer);
          }

          const timer = setInterval(() => {
            fetchMonitoringDataRef.current(true);
          }, 30 * 1000);

          (window as any).monitoringTimer = timer;

          alert(`${message}\n자동으로 30초 갱신으로 전환되었습니다.`);
        } else {
          handleStopMonitoring();
          alert(`모니터링이 중지되었습니다.\n${message}`);
        }
      } else {
        handleStopMonitoring();
        alert(`오류로 인해 모니터링이 중지되었습니다.\n${message}`);
      }
    },
    [
      isMonitoring,
      getAutoRefreshInterval,
      setAutoRefresh,
      handleStopMonitoring,
      alert,
    ]
  );

  handleMonitoringErrorRef.current = handleMonitoringError;

  useEffect(() => {
    return () => {
      if ((window as any).monitoringTimer) {
        clearInterval((window as any).monitoringTimer);
        delete (window as any).monitoringTimer;
      }

      setIsMonitoring(false);
      setSecureGWLoading(false);
      setEmsLoading(false);
    };
  }, [setSecureGWLoading, setEmsLoading]);

  const handleDeviceSelectionConfirm = useCallback(
    (devices: SelectedDevice[]) => {
      setSelectedDevices(devices);
      if (devices.length > 0) {
        setEquipmentGroup("");
      }
    },
    []
  );

  const handleReset = useCallback(() => {
    setSelectedDevices([]);
    setEquipmentGroup("");
    setEquipmentName("");
    setUserName("");
  }, []);

  return {
    searchDeviceModal,

    equipmentGroup,
    setEquipmentGroup,
    equipmentName,
    setEquipmentName,
    userName,
    setUserName,

    selectedDevices,
    setSelectedDevices,
    equipmentGroupDisplayText,

    autoRefresh,
    handleAutoRefreshChange,
    searchCondition,
    handleSearchConditionChange,

    timeValue,
    setTimeValue,

    countValue,
    setCountValue,

    isMonitoring,

    secureGWLoading,
    secureGWData,
    secureGWTotalCount,
    secureGWTimestamp,

    emsLoading,
    emsData,
    emsTotalCount,
    emsTimestamp,

    fetchMonitoringData,
    handleSearch,
    handleStartMonitoring,
    handleStopMonitoring,
    handleDeviceSelectionConfirm,
    handleReset,
    handleMonitoringError,
  };
};
