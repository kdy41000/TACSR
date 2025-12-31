import React from "react";
import { SearchWrapper, DateRangePicker, Button } from "../../components/ui";
import { CardBox, CardHeading, CardWrapper } from "../../components/card";
import { RmTypeKeys } from "./types/statistics";
import { useRmStatistic } from "./hook/use-rm-statistic";

const rmTypeLabels: Record<RmTypeKeys, string> = {
  total: "전체",
  r001: "장비 + 작업자 지정",
  r002: "장비 지정",
  r003: "작업자 지정",
  r004: "RM 작업 종료시간 단축",
  r005: "RM 작업 종료시간 연장",
};

const RmStatistic: React.FC = () => {
  const {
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
  } = useRmStatistic();

  return (
    <>
      <SearchWrapper>
        <div className="mu-search-group">
          <div className="mu-search-row">
            <DateRangePicker
              label={"RM 승인시간"}
              labelClass="mu-search-label"
              tooltip={"종료시간 : 포함안됨"}
              startDate={dateRange.startDate}
              endDate={dateRange.endDate}
              onChange={({ startDate, endDate }) => {
                setDateRange({ startDate, endDate });
              }}
            />
          </div>
        </div>
        <div className="mu-search-btn">
          <Button
            label={"조회"}
            variant={"primary"}
            icon={"search"}
            iconPosition={"left"}
            onClick={handleSearch}
          />
        </div>
      </SearchWrapper>
      <CardHeading searchText={searchText} timestamp={timestamp} />
      <CardWrapper size={"small"}>
        {(Object.keys(rmTypeLabels) as RmTypeKeys[]).map((rmType) => {
          const title = rmTypeLabels[rmType];
          const totalCnt = getTotal(rmType);
          const successCnt = getSuccess(rmType);
          const failureCnt = getFailure(rmType);
          const successRate = calcPercent(successCnt, totalCnt);
          const failureRate = calcPercent(failureCnt, totalCnt);

          return (
            <CardBox
              key={rmType}
              title={title}
              totalCnt={totalCnt}
              successCnt={successCnt}
              failureCnt={failureCnt}
              successRate={successRate}
              failureRate={failureRate}
              type={rmType}
              onClick={(type, stat) => openDetailWindow(type, stat)}
            />
          );
        })}
      </CardWrapper>
    </>
  );
};

export default RmStatistic;
