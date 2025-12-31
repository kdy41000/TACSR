import React, { useEffect, useMemo } from "react";
import { useSystemMgmt } from "./hook/use-system-mgmt";
import {
  SearchWrapper,
  Button,
  Selectbox,
  Input,
  FilterSelectbox,
} from "../../components/ui";
import {
  FilterSelectboxOption,
  PaginationState,
  SelectboxOption,
  SortModelItem,
} from "../../types";

import { ColDef } from "ag-grid-community";
import { DataGrid, EditableRadio } from "../../components/data-grid";
import QueueNmModal from "./modal/queue-modal";
import HistoryModal from "./modal/history-modal";
import ApiKeyModifyModal from "../apikey/modal/apikey-modify-modal";
import ApiKeyModal from "../apikey/modal/apikey-modal";
import { optionsYn } from "../../constants/constants";

const System: React.FC = () => {
  const {
    codeStore,
    searchMtsoId,
    setSearchMtsoId,
    searchEqpClId,
    setSearchEqpClId,
    searchEqpInfo,
    setSearchEqpInfo,
    searchConnYn,
    setSearchConnYn,
    searchExpFuncUseYn,
    setSearchExpFuncUseYn,
    rowData,
    resetGrid,
    timestamp,
    totalCount,
    isLoading,
    pagination,
    sorting,
    handleSelectionChange,
    fetchData,
    handleSearch,
    handleDataExcelDownload,
    handleCellDblClick,
    historyModal,
    historyData,
    queueNmModal,
    handleOpenQueueModal,
    queueData,
    handleOnMakeKey,
    handleDelete,
    handleSortChange,
    handlePageChange,
    handleExpFuncUseYnChange,
    modifyModal,
    modifyData,
    handleOpenModifyModal,
    handleModify,
    apiKeyModal,
    apiKeyInfo,
    handleOpenApiKeyModal,
  } = useSystemMgmt();

  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        field: "mtsoNm",
        headerName: "국사",
        sortable: true,
        filter: true,
      },
      {
        field: "splyBpNm",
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
        field: "eqpId",
        headerName: "장비ID",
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
        field: "firstConnDtm",
        headerName: "최초 연동일",
        sortable: true,
        filter: true,
      },
      {
        field: "lastConnDtm",
        headerName: "최종 연동일",
        sortable: true,
        filter: true,
      },
      {
        field: "connYn",
        headerName: "연동상태",
        sortable: true,
        filter: true,
        cellClass: (params) =>
          params.value === "Y" ? "color-positive" : "color-negative",
      },
      {
        headerName: "작업전송ON/OFF",
        field: "expFuncUseYn",
        cellRenderer: (params: any) =>
          params.data?.workMqNm ? (
            <EditableRadio
              rowId={params.data.eqpId}
              columnId={params.colDef.field}
              selectedValue={params.value}
              rowIdKey={"eqpId"}
              options={[
                { value: "Y", label: "활성" },
                { value: "N", label: "비활성" },
              ]}
              name={`radio-${params.data.eqpId}-${params.colDef.field}`}
              updateData={handleExpFuncUseYnChange}
            />
          ) : null,
      },
      {
        field: "buttons",
        headerName: "RabbitMQ Queue이름",
        sortable: false,
        filter: false,
        width: 300,
        cellRenderer: (params: any) => (
          <>
            {params.data.workMqNm ? (
              <>
                <Button
                  label={"작업전송"}
                  className="mu-btn-outline"
                  onClick={() =>
                    handleOpenQueueModal({
                      type: "작업전송",
                      queueNm: params.data.workMqNm,
                    })
                  }
                />
                <Button
                  label={"RM승인"}
                  className="mu-btn-outline mu-btn-secondary"
                  onClick={() =>
                    handleOpenQueueModal({
                      type: "RM승인",
                      queueNm: params.data.realMqNm,
                    })
                  }
                />
                <Button
                  label={"삭제"}
                  className="mu-btn-negative"
                  onClick={() => handleDelete(params.data)}
                />
              </>
            ) : (
              <Button
                label={"발급"}
                className="mu-btn-primary"
                onClick={() => handleOnMakeKey(params.data)}
              />
            )}
          </>
        ),
      },
      {
        field: "apikeyButton",
        headerName: "API키",
        sortable: false,
        filter: false,
        width: 150,
        cellRenderer: (params: any) => {
          const apiKeys = params.data?.apiKeys;
          return (
            <>
              {!apiKeys ? (
                <Button
                  label={"등록"}
                  className="mu-btn-primary"
                  onClick={() =>
                    handleOpenModifyModal({
                      emsIp: params.data.repIpAddr,
                    })
                  }
                />
              ) : (
                <Button
                  label={"보기"}
                  className="mu-btn-outline"
                  onClick={() => handleOpenApiKeyModal(apiKeys)}
                />
              )}
            </>
          );
        },
      },
    ],
    [
      handleDelete,
      handleOnMakeKey,
      handleOpenQueueModal,
      handleExpFuncUseYnChange,
      handleOpenModifyModal,
      handleOpenApiKeyModal,
    ]
  );

  const handleServerSortChanged = async (sortModel: SortModelItem[]) => {
    handleSortChange(sortModel);
    await fetchData(sortModel, pagination);
  };

  const handlePageChangeEvent = async (page: PaginationState) => {
    handlePageChange(page);
    await fetchData(sorting, page);
  };

  useEffect(() => {
    const fetchCodes = async () => {
      await codeStore.fetchCodeList("MTSO_LIST");
      await codeStore.fetchCodeList("CL_LIST");
      handleSearch();
    };

    fetchCodes();
  }, [codeStore]);

  return (
    <>
      <SearchWrapper>
        <div className="mu-search-group">
          <div className="mu-search-row">
            <Selectbox
              label={"국사"}
              labelClass="mu-search-label"
              className="mu-search-item"
              widthClass="w200"
              optionAll
              options={codeStore.codes["MTSO_LIST"]}
              value={searchMtsoId}
              onOptionSelect={(e: SelectboxOption) => setSearchMtsoId(e.value)}
            />
            <FilterSelectbox
              labelClass="mu-search-label"
              label={"장비군"}
              options={codeStore.codes["CL_LIST"]}
              value={searchEqpClId}
              onOptionSelect={(e: FilterSelectboxOption) =>
                setSearchEqpClId(e.value)
              }
            />
            <Input
              type="text"
              placeholder="입력해주세요."
              label="장비명/장비 IP"
              labelClass="mu-search-label"
              className="mu-search-item"
              value={searchEqpInfo}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setSearchEqpInfo(e.target.value)
              }
              onKeyDown={(e: React.KeyboardEvent) => {
                if (e.key === "Enter") handleSearch();
              }}
            />
            <Selectbox
              label={"연동상태"}
              labelClass="mu-search-label"
              className="mu-search-item"
              optionAll
              options={optionsYn}
              value={searchConnYn}
              onOptionSelect={(e: SelectboxOption) => setSearchConnYn(e.value)}
            />
            <Selectbox
              label={"작업전송상태"}
              labelClass="mu-search-label"
              className="mu-search-item"
              optionAll
              options={optionsYn}
              value={searchExpFuncUseYn}
              onOptionSelect={(e: SelectboxOption) =>
                setSearchExpFuncUseYn(e.value)
              }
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
          <Button
            label={"Excel 저장"}
            variant={"secondary"}
            icon={"down"}
            iconPosition={"left"}
            onClick={handleDataExcelDownload}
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
        onCellDblClick={handleCellDblClick}
        pagination={pagination}
        setPagination={handlePageChange}
        onPageChange={handlePageChangeEvent}
        autoColumnWidth
      />
      <QueueNmModal
        isOpen={queueNmModal.isOpen}
        onClose={queueNmModal.close}
        data={queueData}
      />
      <HistoryModal
        isOpen={historyModal.isOpen}
        onClose={historyModal.close}
        data={historyData}
      />
      <ApiKeyModifyModal
        isOpen={modifyModal.isOpen}
        onClose={modifyModal.close}
        onModify={handleModify}
        data={modifyData}
      />
      <ApiKeyModal
        isOpen={apiKeyModal.isOpen}
        onClose={apiKeyModal.close}
        apiKeyInfo={apiKeyInfo}
      />
    </>
  );
};

export default System;
