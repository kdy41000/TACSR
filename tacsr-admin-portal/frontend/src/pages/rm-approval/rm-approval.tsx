import React, { useMemo } from "react";
import {
  Button,
  DateRangePicker,
  FilterSelectbox,
  Input,
  SearchWrapper,
  Selectbox,
} from "../../components/ui";
import {
  DataGridColDef,
  FilterSelectboxOption,
  SelectboxOption,
} from "../../types";

import { DataGrid } from "../../components/data-grid";
import { useRmApproval } from "./hook/use-rm-approval";

const RmApproval: React.FC = () => {
  const {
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
    resetGrid,
    timestamp,
    totalCount,
    isLoading,
    pagination,
    handleSearch,
    handleServerSortChanged,
    handlePageChangeEvent,
    handlePageChange,
    handleSelectionChange,
    handleRmApproval,
  } = useRmApproval();

  const columnDefs: DataGridColDef[] = useMemo(
    () => [
      {
        headerName: "",
        checkboxSelection: true,
        headerCheckboxSelection: true,
        width: 50,
      },
      {
        field: "eqpId",
        headerName: "장비번호",
        sortable: true,
        filter: true,
        cellStyle: { textAlign: "center" },
      },
      {
        field: "splyBpId",
        headerName: "벤더",
        sortable: true,
        filter: true,
      },
      {
        field: "eqpClNm",
        headerName: "장비군",
        sortable: true,
        filter: true,
      },
      {
        field: "eqpNm",
        headerName: "장비명",
        sortable: true,
        filter: true,
      },
      {
        field: "eqpEmsNm",
        headerName: "EMS의 장비명",
        sortable: true,
        filter: true,
      },
      {
        field: "repIpAddr",
        headerName: "장비 IP",
        sortable: true,
        filter: true,
      },
      {
        field: "repIpAddr1",
        headerName: "장비 IP_2",
        sortable: true,
        filter: true,
      },
      {
        field: "repIpAddr2",
        headerName: "장비 IP_3",
        sortable: true,
        filter: true,
      },
      {
        field: "repIpAddr3",
        headerName: "장비 IP_4",
        sortable: true,
        filter: true,
      },
      {
        field: "repIpAddr4",
        headerName: "장비 IP_5",
        sortable: true,
        filter: true,
      },
      {
        field: "repIpAddr5",
        headerName: "장비 IP_6",
        sortable: true,
        filter: true,
      },
      {
        field: "mtsoNm",
        headerName: "국사",
        sortable: true,
        filter: true,
      },
    ],
    [],
  );

  return (
    <>
      <SearchWrapper>
        <div className="mu-search-group">
          <div className="mu-search-row">
            <Selectbox
              labelClass="mu-search-label"
              label={"벤더"}
              optionAll
              options={codeStore.codes["VENDOR"]}
              value={searchVendorId}
              onOptionSelect={(e: SelectboxOption) =>
                setSearchVendorId(e.value)
              }
            />

            <FilterSelectbox
              labelClass="mu-search-label"
              label={"장비군"}
              options={codeStore.codes["EQP_CL"]}
              value={searchEqpCl}
              onOptionSelect={(e: FilterSelectboxOption) =>
                setSearchEqpCl(e.value)
              }
            />
            <Input
              label={"장비명 / 장비 IP"}
              labelClass="mu-search-label"
              className="mu-search-item"
              placeholder="입력해주세요."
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
        </div>
        <div className="mu-search-btn">
          <div className="mu-search-row">
            <Button
              label={"조회"}
              variant={"primary"}
              className="w110"
              icon={"search"}
              onClick={handleSearch}
            />
          </div>
        </div>
      </SearchWrapper>
      <SearchWrapper>
        <div className="mu-search-group">
          <div className="mu-search-row">
            <DateRangePicker
              label={"*기간"}
              labelClass="mu-search-label color-primary"
              tooltip={"종료시간: 포함안됨"}
              startDate={dateRange.startDate}
              endDate={dateRange.endDate}
              onChange={({ startDate, endDate }) => {
                setDateRange({ startDate, endDate });
              }}
            />
            <Selectbox
              labelClass="mu-search-label"
              label={"RM 유형"}
              options={(codeStore?.codes?.["RM_TYP_CD"] ?? []).filter(
                (o) => !["R004", "R005"].includes(o.value),
              )}
              value={rmTypeCd}
              onOptionSelect={(e: SelectboxOption) => {
                setRmTypeCd(e.value);
                if (e.value === "R002") {
                  setOprrId("");
                  setOprrDisabled(true);
                } else {
                  setOprrDisabled(false);
                }
              }}
            />
            <Input
              label={"작업자 ID"}
              labelClass="mu-search-label"
              className="mu-search-item w150"
              placeholder="입력해주세요."
              type={"text"}
              value={oprrId}
              disabled={oprrDisabled}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setOprrId(e.target.value)
              }
              onKeyDown={(e: React.KeyboardEvent) => {
                if (e.key === "Enter") handleSearch();
              }}
            />
          </div>
        </div>
        <div className="mu-search-btn">
          <Button
            label={"RM 승인"}
            className="mu-btn-negative w110"
            icon={"check"}
            iconPosition={"left"}
            onClick={handleRmApproval}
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

export default RmApproval;
