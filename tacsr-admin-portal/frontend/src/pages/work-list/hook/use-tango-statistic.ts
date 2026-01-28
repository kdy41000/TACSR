import { useCallback, useEffect, useMemo, useState } from "react";
import { useActionLogger } from "../../../hooks/action-logger";
import { useModal } from "../../../hooks/modal";
import { getTodayRange } from "../../../utils";
import { TangoStat, TangoTypeKeys } from "../types/statistics";
import dayjs from "dayjs";
import { $axios } from "../../../api";
import { ApiRes, DateRange } from "../../../types";
import { TangoStatisticList } from "../types/work-list-payload";

export const useTangoStatistic = () => {
  const { alert } = useModal();
  const { action } = useActionLogger();
  const [dateRange, setDateRange] = useState<DateRange>(() => getTodayRange());

  const [searchParam, setSearchParam] = useState<{
    searchDateType?: string;
    startDate?: string;
    endDate?: string;
  }>({});
  const [searchText, setSearchText] = useState("");
  const [data, setData] = useState<TangoStat[]>([]);
  const [timestamp, setTimestamp] = useState<Date | null>(null);

  const handleSearch = async () => {
    const start = dayjs(dateRange.startDate);
    const end = dayjs(dateRange.endDate);

    if (start.isAfter(end)) {
      alert("조회 범위가 잘못되었습니다.");
      return;
    }

    const params: TangoStatisticList = {
      startDate: dayjs(dateRange.startDate).format("YYYYMMDDHHmm"),
      endDate: dayjs(dateRange.endDate).format("YYYYMMDDHHmm"),
    };

    action("list", params, async () => {
      try {
        const response = await $axios.post<ApiRes>(
          "/workList/tangoStatisticList",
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
    let total: TangoStat | undefined;
    let success: TangoStat | undefined;
    let failure: TangoStat | undefined;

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
    (type: TangoTypeKeys) => statMap.TOTAL?.[type] ?? 0,
    [statMap]
  );

  const getSuccess = useCallback(
    (type: TangoTypeKeys) => statMap.Y?.[type] ?? 0,
    [statMap]
  );

  const getFailure = useCallback(
    (type: TangoTypeKeys) => statMap.N?.[type] ?? 0,
    [statMap]
  );

  const calcPercent = (part: number, total: number) => {
    return total > 0 ? Math.round((part / total) * 100) : 0;
  };

  const openDetailWindow = (type: string, stat: "Y" | "N" | "") => {
    const searchEmsExpStatCd = stat;
    const startDate = searchParam?.startDate ?? "";
    const endDate = searchParam?.endDate ?? "";
    if (!startDate || !endDate) {
      alert("조회 후 시도해주세요.");
      return;
    }

    const newWindow = window.open(
      "/tango-history",
      "_blank",
      "width=1200,height=800"
    );

    const handleMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      if (event.data?.type === "READY") {
        const payload = {
          searchEmsExpStatCd,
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
