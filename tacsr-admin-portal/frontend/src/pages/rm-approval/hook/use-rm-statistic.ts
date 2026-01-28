import { useCallback, useEffect, useMemo, useState } from "react";
import { useActionLogger } from "../../../hooks/action-logger";
import { useModal } from "../../../hooks/modal";
import { getTodayRange } from "../../../utils";
import { RmStat, RmTypeKeys } from "../types/statistics";
import dayjs from "dayjs";
import { $axios } from "../../../api";
import { ApiRes, DateRange } from "../../../types";
import { RmStatisticList } from "../types/rm-approval-payload";

export const useRmStatistic = () => {
  const { alert } = useModal();
  const { action } = useActionLogger();
  const [dateRange, setDateRange] = useState<DateRange>(() => getTodayRange());

  const [searchParam, setSearchParam] = useState<{
    startDate?: string;
    endDate?: string;
  }>({});
  const [searchText, setSearchText] = useState("");
  const [data, setData] = useState<RmStat[]>([]);
  const [timestamp, setTimestamp] = useState<Date | null>(null);

  const handleSearch = async () => {
    const start = dayjs(dateRange.startDate);
    const end = dayjs(dateRange.endDate);

    if (start.isAfter(end)) {
      alert("조회 범위가 잘못되었습니다.");
      return;
    }

    const params: RmStatisticList = {
      startDate: dayjs(dateRange.startDate).format("YYYYMMDDHHmmss"),
      endDate: dayjs(dateRange.endDate).format("YYYYMMDDHHmmss"),
    };

    action("list", params, async () => {
      try {
        const response = await $axios.post<ApiRes>(
          "/rmApproval/rmStatisticList",
          params
        );
        if (response.data.success) {
          const result = response.data.result;
          setSearchParam(result.searchParam);
          setData(result.items || []);
          setTimestamp(result.timestamp);
        } else {
          setData([]);
        }
      } catch (error) {
        console.error(error);
        setData([]);
      }
    });
  };

  const statMap = useMemo(() => {
    let total: RmStat | undefined;
    let success: RmStat | undefined;
    let failure: RmStat | undefined;

    for (const row of data) {
      if (row.statCd === "TOTAL") total = row;
      else if (row.statCd === "Y") success = row;
      else if (row.statCd === "N") failure = row;
    }

    return {
      TOTAL: total,
      Y: success,
      N: failure,
    };
  }, [data]);

  const getTotal = useCallback(
    (type: RmTypeKeys) => statMap.TOTAL?.[type] ?? 0,
    [statMap]
  );

  const getSuccess = useCallback(
    (type: RmTypeKeys) => statMap.Y?.[type] ?? 0,
    [statMap]
  );

  const getFailure = useCallback(
    (type: RmTypeKeys) => statMap.N?.[type] ?? 0,
    [statMap]
  );

  const calcPercent = (part: number, total: number) => {
    return total > 0 ? Math.round((part / total) * 100) : 0;
  };

  const openDetailWindow = (type: string, stat: "Y" | "N" | "") => {
    const startDate = searchParam?.startDate ?? "";
    const endDate = searchParam?.endDate ?? "";
    if (!startDate || !endDate) {
      alert("조회 후 시도해주세요.");
      return;
    }

    const newWindow = window.open(
      "/rm-history",
      "_blank",
      "width=1200,height=800"
    );

    const handleMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      if (event.data?.type === "READY") {
        const payload = {
          rmStatus: stat,
          rmTypeCd: type === "total" ? "" : type.toUpperCase(),
          startDate,
          endDate,
        };
        newWindow?.postMessage(payload, window.location.origin);
        window.removeEventListener("message", handleMessage);
      }
    };

    window.addEventListener("message", handleMessage);
  };

  useEffect(() => {
    if (searchParam?.startDate && searchParam?.endDate) {
      setSearchText(
        `${dayjs(searchParam.startDate).format("YYYY-MM-DD HH:mm")} ~ ${dayjs(
          searchParam.endDate
        ).format("YYYY-MM-DD HH:mm")}`
      );
    } else {
      setSearchText("");
    }
  }, [searchParam]);

  useEffect(() => {
    handleSearch();
  }, []);

  return {
    searchParam,
    setSearchText,
    dateRange,
    setDateRange,
    handleSearch,
    searchText,
    timestamp,
    getTotal,
    getSuccess,
    getFailure,
    calcPercent,
    openDetailWindow,
  };
};
