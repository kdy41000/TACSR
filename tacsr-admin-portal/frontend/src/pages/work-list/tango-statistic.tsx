import React from "react";
import { SearchWrapper, DateRangePicker, Button } from "../../components/ui";
import { CardBox, CardHeading, CardWrapper } from "../../components/card";
import { useTangoStatistic } from "./hook/use-tango-statistic";
import { TangoTypeKeys } from "./types/statistics";

const tangoTypeLabels: Record<TangoTypeKeys, string> = {
  total: "전체",
};

const TangoStatistic: React.FC = () => {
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
  } = useTangoStatistic();

  return (
    <>
      <SearchWrapper>
        <div className="mu-search-group">
          <div className="mu-search-row">
            <DateRangePicker
              label={"TANGO 승인시간"}
              labelClass="mu-search-label"
              tooltip={[
                "TANGO 승인시간: 작업등록 후 TANGO 승인시간(MAX) / WM API호출 파라미터",
                "종료시간: 포함안됨",
              ]}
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
      <CardWrapper size={"large"}>
        {(Object.keys(tangoTypeLabels) as TangoTypeKeys[]).map((tangoType) => {
          const title = tangoTypeLabels[tangoType];
          const totalCnt = getTotal(tangoType);
          const successCnt = getSuccess(tangoType);
          const failureCnt = getFailure(tangoType);
          const successRate = calcPercent(successCnt, totalCnt);
          const failureRate = calcPercent(failureCnt, totalCnt);

          return (
            <CardBox
              key={tangoType}
              title={title}
              totalCnt={totalCnt}
              successCnt={successCnt}
              failureCnt={failureCnt}
              successRate={successRate}
              failureRate={failureRate}
              type={tangoType}
              onClick={(type, stat) => openDetailWindow(type, stat)}
            />
          );
        })}
      </CardWrapper>
    </>
  );
};

export default TangoStatistic;
