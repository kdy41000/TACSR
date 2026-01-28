import { useCallback, useEffect, useMemo, useState } from "react";
import { useActionLogger } from "../../../hooks/action-logger";
import { useModal } from "../../../hooks/modal";
import { workDateType } from "../../../constants/constants";
import { getTodayRange } from "../../../utils";
import dayjs from "dayjs";
import { $axios } from "../../../api";
import { TacsStat, TacsTypeKeys } from "../types/statistics";
import { ApiRes, DateRange } from "../../../types";
import { TacsStatisticList } from "../types/work-list-payload";

export const useTacsStatistic = () => {
  const { alert } = useModal();
  const { action } = useActionLogger();
  const [searchDateType, setSearchDateType] = useState<string | null>(
    workDateType[0].value
  );
  const [dateRange, setDateRange] = useState<DateRange>(() => getTodayRange());

  const [searchParam, setSearchParam] = useState<{
    searchDateType?: string;
    startDate?: string;
    endDate?: string;
  }>({});
  const [searchText, setSearchText] = useState("");
  const [data, setData] = useState<TacsStat[]>([]);
  const [timestamp, setTimestamp] = useState<Date | null>(null);

  const handleSearch = async () => {
    const start = dayjs(dateRange.startDate);
    const end = dayjs(dateRange.endDate);

    if (start.isAfter(end)) {
      alert("조회 범위가 잘못되었습니다.");
      return;
    }

    const params: TacsStatisticList = {
      searchDateType,
      startDate: dayjs(dateRange.startDate).format("YYYYMMDDHHmmss"),
      endDate: dayjs(dateRange.endDate).format("YYYYMMDDHHmmss"),
    };

    action("list", params, async () => {
      try {
        const response = await $axios.post<ApiRes>(
          "/workList/tacsStatisticList",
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
    let total: TacsStat | undefined;
    let success: TacsStat | undefined;
    let failure: TacsStat | undefined;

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
    (type: TacsTypeKeys) => statMap.TOTAL?.[type] ?? 0,
    [statMap]
  );

  const getSuccess = useCallback(
    (type: TacsTypeKeys) => statMap.Y?.[type] ?? 0,
    [statMap]
  );

  const getFailure = useCallback(
    (type: TacsTypeKeys) => statMap.N?.[type] ?? 0,
    [statMap]
  );

  const calcPercent = (part: number, total: number) => {
    return total > 0 ? Math.round((part / total) * 100) : 0;
  };

  const openDetailWindow = (type: string, stat: "Y" | "N" | "") => {
    const searchEmsExpStatCd = stat;
    const searchDomainCd =
      type === "access" ? "100000" : type === "core" ? "105" : "";
    const searchDateType = searchParam?.searchDateType ?? "";
    const startDate = searchParam?.startDate ?? "";
    const endDate = searchParam?.endDate ?? "";
    if (!startDate || !endDate) {
      alert("조회 후 시도해주세요.");
      return;
    }

    const newWindow = window.open(
      "/tacs-history",
      "_blank",
      "width=1200,height=800"
    );

    const handleMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      if (event.data?.type === "READY") {
        const payload = {
          searchEmsExpStatCd,
          searchDomainCd,
          searchDateType,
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
    if (
      searchParam?.searchDateType &&
      searchParam?.startDate &&
      searchParam?.endDate
    ) {
      setSearchText(
        `${
          workDateType.find((x) => x.value === searchParam?.searchDateType)
            ?.label
        }, ${dayjs(searchParam.startDate).format("YYYY-MM-DD HH:mm")} ~ ${dayjs(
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
    searchDateType,
    setSearchDateType,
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
