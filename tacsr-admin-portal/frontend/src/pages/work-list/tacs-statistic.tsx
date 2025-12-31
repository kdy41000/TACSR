import React from "react";
import {
  SearchWrapper,
  DateRangePicker,
  Button,
  Selectbox,
} from "../../components/ui";
import { workDateType } from "../../constants/constants";
import { SelectboxOption } from "../../types";
import { CardBox, CardHeading, CardWrapper } from "../../components/card";
import { useTacsStatistic } from "./hook/use-tacs-statistic";
import { TacsTypeKeys } from "./types/statistics";

const tacsTypeLabels: Record<TacsTypeKeys, string> = {
  total: "전체",
  core: "Core",
  access: "Access",
  etc: "그 외",
};

const TacsStatistic: React.FC = () => {
  const {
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
  } = useTacsStatistic();

  return (
    <>
      <SearchWrapper>
        <div className="mu-search-group">
          <div className="mu-search-row">
            <div className="mu-search-set">
              <Selectbox
                label={"기간"}
                labelClass="mu-search-label w90"
                className="mu-search-item"
                tooltip={[
                  "TACS수집시간: TACS에서 TANGO의 명령어정보 api호출 후 응답받은 시간",
                  "작업시작시간: 작업등록시 작업시간",
                  "종료시간: 포함안됨",
                ]}
                options={workDateType}
                value={searchDateType}
                onOptionSelect={(e: SelectboxOption) =>
                  setSearchDateType(e.value)
                }
              />
              <DateRangePicker
                startDate={dateRange.startDate}
                endDate={dateRange.endDate}
                onChange={({ startDate, endDate }) => {
                  setDateRange({ startDate, endDate });
                }}
              />
            </div>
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
      <CardWrapper>
        {(Object.keys(tacsTypeLabels) as TacsTypeKeys[]).map((tacsType) => {
          const title = tacsTypeLabels[tacsType];
          const totalCnt = getTotal(tacsType);
          const successCnt = getSuccess(tacsType);
          const failureCnt = getFailure(tacsType);
          const successRate = calcPercent(successCnt, totalCnt);
          const failureRate = calcPercent(failureCnt, totalCnt);

          return (
            <CardBox
              key={tacsType}
              title={title}
              totalCnt={totalCnt}
              successCnt={successCnt}
              failureCnt={failureCnt}
              successRate={successRate}
              failureRate={failureRate}
              type={tacsType}
              onClick={
                tacsType === "etc"
                  ? undefined
                  : (type, stat) => openDetailWindow(type, stat)
              }
            />
          );
        })}
      </CardWrapper>
    </>
  );
};

export default TacsStatistic;
