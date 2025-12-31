import {
  SearchWrapper,
  Button,
  Selectbox,
  Input,
  Checkbox,
  SplitPane,
} from "../../components/ui";
import { DataGrid } from "../../components/data-grid";
import SearchDeviceModal from "./modal/search-device-modal";
import { useMonitoring } from "./hook/use-monitoring";
import React, { useEffect } from "react";

const getGradeIconClass = (commandGrade: number | string) => {
  const grade = Number(commandGrade);
  switch (grade) {
    case 1:
      return "critical";
    case 2:
      return "major";
    case 3:
      return "minor";
    case 5:
      return "information";
    default:
      return "";
  }
};

const Monitoring: React.FC = () => {
  const {
    searchDeviceModal,

    setEquipmentGroup,
    equipmentName,
    setEquipmentName,
    userName,
    setUserName,

    selectedDevices,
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

    emsLoading,
    emsData,
    emsTotalCount,
    emsTimestamp,

    handleSearch,
    handleStartMonitoring,
    handleStopMonitoring,
    handleDeviceSelectionConfirm,
    handleReset,
  } = useMonitoring();

  useEffect(() => {
    return () => {
      if (isMonitoring) {
        handleStopMonitoring();
      }
    };
  }, [isMonitoring, handleStopMonitoring]);

  useEffect(() => {
    const handleBeforeUnload = () => {
      if ((window as any).monitoringTimer) {
        clearInterval((window as any).monitoringTimer);
        delete (window as any).monitoringTimer;
      }
    };

    window.addEventListener("beforeunload", handleBeforeUnload);

    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, []);

  return (
    <>
      <SearchWrapper>
        <div className="mu-search-group">
          <div className="mu-search-row">
            <div className="mu-search-set">
              <Input
                type="text"
                placeholder=""
                label="장비군"
                labelClass="mu-search-label"
                className="mu-search-item"
                style={{ width: "300px" }}
                value={equipmentGroupDisplayText}
                onChange={(e) => setEquipmentGroup(e.target.value)}
                readOnly={true}
              />
              <Button
                label={"장비선택"}
                variant={"primary"}
                icon={"check"}
                iconPosition={"left"}
                onClick={searchDeviceModal.open}
              />
              <Button
                label={"초기화"}
                icon={"reset"}
                iconPosition={"left"}
                className="mu-btn-negative"
                onClick={handleReset}
              />
            </div>
            <Input
              type="text"
              placeholder="입력해주세요."
              label="장비명"
              labelClass="mu-search-label"
              className="mu-search-item"
              value={equipmentName}
              onChange={(e) => setEquipmentName(e.target.value)}
            />
            <Input
              type="text"
              placeholder="입력해주세요."
              label="사용자"
              labelClass="mu-search-label"
              className="mu-search-item"
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
            />
          </div>
          <div className="mu-search-row">
            <div className="mu-search-item">
              <span className="mu-search-label">자동갱신</span>
              <Checkbox
                label={"10초"}
                checked={autoRefresh.tenSeconds}
                disabled={isMonitoring}
                onChange={(e) =>
                  handleAutoRefreshChange("tenSeconds", e.target.checked)
                }
              />
              <Checkbox
                label={"20초"}
                checked={autoRefresh.twentySeconds}
                disabled={isMonitoring}
                onChange={(e) =>
                  handleAutoRefreshChange("twentySeconds", e.target.checked)
                }
              />
              <Checkbox
                label={"30초"}
                checked={autoRefresh.thirtySeconds}
                disabled={isMonitoring}
                onChange={(e) =>
                  handleAutoRefreshChange("thirtySeconds", e.target.checked)
                }
              />
              <Checkbox
                label={"60초"}
                checked={autoRefresh.sixtySeconds}
                disabled={isMonitoring}
                onChange={(e) =>
                  handleAutoRefreshChange("sixtySeconds", e.target.checked)
                }
              />
            </div>
            <div className="mu-search-item">
              <span className="mu-search-label">조회조건</span>
              <Checkbox
                label={"시간 조회"}
                checked={searchCondition.timeQuery}
                onChange={(e) =>
                  handleSearchConditionChange("timeQuery", e.target.checked)
                }
              />
              <Checkbox
                label={"건수 조회"}
                checked={searchCondition.countQuery}
                onChange={(e) =>
                  handleSearchConditionChange("countQuery", e.target.checked)
                }
              />
            </div>
            {searchCondition.timeQuery ? (
              <Selectbox
                label={"시간"}
                labelClass="mu-search-label"
                className="mu-search-item"
                value={timeValue}
                onOptionSelect={(option) => setTimeValue(option.value || "10")}
                options={[
                  { label: "5분", value: "5" },
                  { label: "10분", value: "10" },
                  { label: "15분", value: "15" },
                ]}
              />
            ) : (
              <Selectbox
                label={"건수"}
                labelClass="mu-search-label"
                className="mu-search-item"
                value={countValue}
                onOptionSelect={(option) =>
                  setCountValue(option.value || "100")
                }
                options={[
                  { label: "100건", value: "100" },
                  { label: "200건", value: "200" },
                  { label: "300건", value: "300" },
                  { label: "500건", value: "500" },
                  { label: "1000건", value: "1000" },
                ]}
              />
            )}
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
            label={"시작"}
            variant={"secondary"}
            icon={"play"}
            iconPosition={"left"}
            onClick={handleStartMonitoring}
            disabled={isMonitoring}
          />
          <Button
            label={"중지"}
            icon={"pause"}
            iconPosition={"left"}
            className="mu-btn-negative"
            onClick={handleStopMonitoring}
            disabled={!isMonitoring}
          />
        </div>
      </SearchWrapper>
      <SplitPane direction="horizontal">
        <div className="mu-splitpane-content">
          <div className="mu-heading">
            <h4 className="mu-heading-subtitle">Secure G/W</h4>
          </div>
          <DataGrid
            totalCount={secureGWTotalCount}
            isLoading={secureGWLoading}
            rowData={secureGWData}
            columnDefs={[
              {
                field: "evtTime",
                headerName: "시간",
                sortable: false,
                filter: true,
                width: 150,
              },
              {
                field: "lnkgTypNm",
                headerName: "EMS구분",
                sortable: false,
                filter: true,
                width: 120,
              },
              {
                field: "mtsoNm",
                headerName: "국사",
                sortable: false,
                filter: true,
                width: 130,
              },
              {
                field: "systemName",
                headerName: "장비명",
                sortable: false,
                filter: true,
                width: 130,
              },
              {
                field: "commandUser",
                headerName: "사용자",
                sortable: false,
                filter: true,
                width: 110,
              },
              {
                field: "commandName",
                headerName: "명령어",
                sortable: false,
                filter: true,
                width: 365,
              },
            ]}
          />
        </div>

        <div className="mu-splitpane-content">
          <div className="mu-heading">
            <h4 className="mu-heading-subtitle">EMS</h4>
          </div>
          <DataGrid
            totalCount={emsTotalCount}
            timestamp={emsTimestamp}
            isLoading={emsLoading}
            rowData={emsData}
            columnDefs={[
              {
                field: "evtTime",
                headerName: "시간",
                sortable: false,
                filter: true,
                width: 150,
              },
              {
                field: "lnkgTypNm",
                headerName: "EMS구분",
                sortable: false,
                filter: true,
                width: 120,
              },
              {
                field: "mtsoNm",
                headerName: "국사",
                sortable: false,
                filter: true,
                width: 130,
              },
              {
                field: "systemName",
                headerName: "장비명",
                sortable: false,
                filter: true,
                width: 130,
              },
              {
                field: "commandUser",
                headerName: "사용자",
                sortable: false,
                filter: true,
                width: 110,
              },
              {
                field: "commandName",
                headerName: "명령어",
                sortable: false,
                filter: true,
                width: 357,
                cellRenderer: (params: any) => {
                  const gradeIconClass = getGradeIconClass(
                    params.data.commandGrade
                  );
                  const isDanger = params.data.dangerYn === "Y";

                  return (
                    <div
                      className={isDanger ? "danger-row" : ""}
                      style={{
                        backgroundColor: isDanger ? "#EEE8AA" : "transparent",
                        padding: "4px",
                        height: "100%",
                        width: "100%",
                        display: "flex",
                        alignItems: "center",
                        boxSizing: "border-box",
                        margin: "-4px",
                      }}
                    >
                      <i className={`mu-icon alram ${gradeIconClass}`}></i>
                      <span style={{ marginLeft: "4px" }}>{params.value}</span>
                    </div>
                  );
                },
              },
            ]}
          />
        </div>
      </SplitPane>

      <SearchDeviceModal
        isOpen={searchDeviceModal.isOpen}
        onClose={searchDeviceModal.close}
        onConfirm={handleDeviceSelectionConfirm}
        selectedDevices={selectedDevices}
      />
    </>
  );
};

export default Monitoring;
