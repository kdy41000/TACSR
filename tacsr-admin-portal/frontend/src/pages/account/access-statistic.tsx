import React, { useEffect, useMemo } from "react";
import { DataGridColDef, SelectboxOption } from "../../types";
import {
  Button,
  Checkbox,
  DatePicker,
  Input,
  SearchWrapper,
  Selectbox,
} from "../../components/ui";

import { DataGrid } from "../../components/data-grid";
import { useAccessStatistic } from "./hook/use-access-statistic";

const AccessStatistic: React.FC = () => {
  const {
    dateType,
    setDateType,
    startDate,
    setStartDate,
    endDate,
    setEndDate,
    searchType,
    setSearchType,
    searchValue,
    setSearchValue,
    chkUser,
    setChkUser,
    chkMenu,
    setChkMenu,
    chkIp,
    setChkIp,
    isLoading,
    rowData,
    totalCount,
    timestamp,
    resetGrid,
    pagination,
    handleSelectionChange,
    handleServerSortChanged,
    handlePageChangeEvent,
    handlePageChange,
    handleSearch,
  } = useAccessStatistic();

  const columnDefs: DataGridColDef[] = useMemo(
    () => [
      {
        field: "evntDtm",
        headerName: "시간",
        sortable: true,
        filter: true,
        cellStyle: { textAlign: "left" },
      },
      {
        field: "userIdName",
        headerName: "사용자ID(이름)",
        sortable: true,
        filter: true,
        cellStyle: { textAlign: "left" },
      },
      {
        field: "menuName",
        headerName: "메뉴명",
        sortable: true,
        filter: true,
        cellStyle: { textAlign: "left" },
      },
      {
        field: "ipAddr",
        headerName: "접속IP",
        sortable: true,
        filter: true,
        cellStyle: { textAlign: "left" },
      },
      {
        field: "cnt",
        headerName: "건수",
        sortable: true,
        filter: true,
        cellStyle: { textAlign: "right" },
      },
    ],
    []
  );

  useEffect(() => {
    handleSearch();
  }, []);

  return (
    <>
      <SearchWrapper>
        <div className="mu-search-group">
          <div className="mu-search-row">
            <div className="mu-search-item">
              <Selectbox
                label={"기간"}
                labelClass="mu-search-label"
                tooltip={"종료시간: 포함안됨"}
                options={[
                  { label: "시간별", value: "hour" },
                  { label: "일별", value: "day" },
                  { label: "월별", value: "month" },
                ]}
                value={dateType}
                onOptionSelect={(e: SelectboxOption) => setDateType(e.value)}
              />
              <div className="mu-search-item">
                <DatePicker
                  value={startDate}
                  onChange={(e: Date) => setStartDate(e)}
                  timeUnits={dateType === "hour" ? ["hour"] : []}
                  dateFormat={dateType === "month" ? "yyyy-MM" : "yyyy-MM-dd"}
                />
                <span>~</span>
                <DatePicker
                  value={endDate}
                  onChange={(e: Date) => setEndDate(e)}
                  timeUnits={dateType === "hour" ? ["hour"] : []}
                  dateFormat={dateType === "month" ? "yyyy-MM" : "yyyy-MM-dd"}
                />
              </div>
            </div>
            <div className="mu-search-set">
              <Selectbox
                labelClass="mu-search-label"
                label={"조회 종류"}
                options={[
                  { label: "사용자 ID", value: "userId" },
                  { label: "메뉴명", value: "menuName" },
                ]}
                value={searchType}
                onOptionSelect={(e: SelectboxOption) => setSearchType(e.value)}
              />
              <Input
                className="mu-search-item"
                type={"text"}
                value={searchValue}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  setSearchValue(e.target.value)
                }
                onKeyDown={(e: React.KeyboardEvent) => {
                  if (e.key === "Enter") handleSearch();
                }}
              />
            </div>

            <div className="mu-search-item">
              <Checkbox
                label={"사용자"}
                checked={chkUser}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  setChkUser(e.target.checked)
                }
              />
              <Checkbox
                label={"메뉴"}
                checked={chkMenu}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  setChkMenu(e.target.checked)
                }
              />
              <Checkbox
                label={"IP"}
                checked={chkIp}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  setChkIp(e.target.checked)
                }
              />
            </div>
          </div>
        </div>
        <div className="mu-search-btn">
          <Button
            label={"조회"}
            variant={"primary"}
            icon={"search"}
            onClick={handleSearch}
          />
        </div>
      </SearchWrapper>
      <DataGrid
        totalCount={totalCount}
        timestamp={timestamp}
        columnDefs={columnDefs}
        rowData={rowData}
        resetGrid={resetGrid}
        isLoading={isLoading}
        onServerSortChanged={handleServerSortChanged}
        onRowClick={(row) => console.log("Row clicked:", row)}
        onSelectionChange={handleSelectionChange}
        pagination={pagination}
        setPagination={handlePageChange}
        onPageChange={handlePageChangeEvent}
        autoColumnWidth
      />
    </>
  );
};

export default AccessStatistic;
