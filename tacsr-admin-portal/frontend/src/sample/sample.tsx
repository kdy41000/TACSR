import React, { useMemo, useState } from "react";
import {
  Button,
  Checkbox,
  DatePicker,
  DateRangePicker,
  FilterSelectbox,
  Input,
  Radio,
  SearchWrapper,
  Selectbox,
  Textarea,
  Tooltip,
} from "../components/ui";
import { useModal } from "../hooks/modal";
import { BulkExcel, Modal } from "../components/modal";
import {
  DataGridColDef,
  FilterSelectboxOption,
  SelectboxOption,
} from "../types";
import { $axios } from "../api";
import { downloadExcel } from "../utils";
import { useLoadingStore } from "../store";

const Sample: React.FC = () => {
  const { setLoading } = useLoadingStore();
  const [sampleInput, setSampleInput] = useState<string>("");
  const [mqAutoResult, setMqAutoResult] = useState<string>("");
  const [mqReCreateResult, setMqReCreateResult] = useState<string>("");
  const [sampleSelect, setSampleSelect] = useState<string | null>("sample-1");
  const [sampleSelectFilter, setSampleSelectFilter] =
    useState<string>("sample-1");
  const [sampleCheckboxes, setSampleCheckboxes] = useState<{
    [key: string]: boolean;
  }>({
    "sample-1": false,
    "sample-2": true,
  });
  const [sampleRadio, setSampleRadio] = useState<string>("sample-1");
  const [sampleDate, setSampleDate] = useState<Date>(new Date());

  const [sampleRange, setSampleRange] = useState<{
    startDate: Date;
    endDate: Date;
  }>(() => {
    const now = new Date();
    const startOfToday = new Date(now);
    startOfToday.setHours(0, 0, 0, 0);

    const endOfNow = new Date(now);
    endOfNow.setSeconds(0, 0);

    return {
      startDate: startOfToday,
      endDate: endOfNow,
    };
  });

  // bulk excel
  const [showBulkExcel, setShowBulkExcel] = useState<boolean>(false);
  const columnDefs: DataGridColDef[] = useMemo(
    () => [
      {
        field: "systemType",
        headerName: "구분",
        width: 150,
        cellStyle: { textAlign: "center" },
      },
      {
        field: "systemVendor",
        headerName: "벤더",
        width: 150,
        cellStyle: { textAlign: "center" },
      },
      {
        field: "equipType",
        headerName: "장비종류",
        width: 150,
        cellStyle: { textAlign: "center" },
      },
      {
        field: "commandName",
        headerName: "명령어",
        width: 200,
        cellStyle: { textAlign: "center" },
      },
      {
        field: "result",
        headerName: "결과",
        width: 150,
        cellStyle: { textAlign: "center" },
      },
    ],
    [],
  );
  //
  const firstModal = useModal();
  const secondModal = useModal();
  const { alert, confirm, confirmDelete, confirmPassword } = useModal();

  const handleSearch = () => {
    const params = {
      sampleInput,
      sampleSelect,
      sampleCheckboxes,
      sampleRadio,
      sampleDate,
    };

    console.log("search params: ", params);
  };

  // 화면 데이터 리스트 다운로드
  const handleDataExcelDownload = () => {
    downloadExcel("/sample/downloadExcel", { name: "User1" }, setLoading)
      .then(() => console.log("다운로드 완료"))
      .catch(() => console.log("다운로드 실패"));
  };

  const handleXssRequest = async () => {
    await $axios.get("/sample/xssTest", {
      params: { param: "<script>alert('test')</script>" },
    });
    await $axios.post("/sample/xssTest", {
      param: "<script>alert('test')</script>",
    });
  };

  const handleRestRequest = async (type: string) => {
    await $axios.post("/sample/restTest", {
      type,
    });
  };

  const handleCreateMqAuto = async () => {
    const res = await $axios.post("/sample/createMqAuto");
    console.log("result::", res);
    if (res.data.result && res.data.result.success) {
      const jsonString = JSON.stringify(res.data.result?.result, null, 2);
      setMqAutoResult(jsonString);
      alert("완료 되었습니다.");
    }
  };

  const handleReCreateMqAuto = async () => {
    const res = await $axios.post("/sample/recreateQuorumQueues");
    console.log("result::", res);
    if (res.data.result && res.data.result.success) {
      const jsonString = JSON.stringify(res.data.result?.result, null, 2);
      setMqReCreateResult(jsonString);
      alert("완료 되었습니다.");
    }
  };

  return (
    <>
      <table className="mu-formbox">
        <thead>
          <tr>
            <th>
              EMS MQ 삭제 후 재생성
              <Tooltip
                contents={
                  "연동EMS관리의 발급된 Queue를 추출하여 삭제 후 재생성합니다."
                }
              />
            </th>
            <td>
              <Textarea
                value={mqReCreateResult}
                onChange={(e: string) => setMqReCreateResult(e)}
                rows={5}
                readOnly
              />
              <Button
                label={"재생성"}
                variant={"primary"}
                onClick={handleReCreateMqAuto}
              />
            </td>
          </tr>
        </thead>
      </table>
      <table className="mu-formbox">
        <thead>
          <tr>
            <th>
              EMS MQ자동생성
              <Tooltip
                contents={
                  "연동EMS관리의 발급되지 않은 Queue를 추출하여 생성합니다."
                }
              />
            </th>
            <td>
              <Textarea
                value={mqAutoResult}
                onChange={(e: string) => setMqAutoResult(e)}
                rows={5}
                readOnly
              />
              <Button
                label={"생성"}
                variant={"primary"}
                onClick={handleCreateMqAuto}
              />
            </td>
          </tr>
        </thead>
      </table>
      <SearchWrapper>
        <div className="mu-search-group">
          <div className="mu-search-row">
            <Button label={"Open Model"} onClick={firstModal.open} />
            <Button
              label={"Open Alert"}
              onClick={() => alert("저장되었습니다.")}
            />
            <Button
              label={"Open Confirm"}
              onClick={async () => {
                const ok = await confirm("진행하시겠습니까?");
                console.log("ok:", ok);
              }}
            />
            <Button
              label={"Open Confirm Delete"}
              onClick={async () => {
                const str = "EMS-01";
                const ok = await confirmDelete(str);
                console.log("ok:", ok);
              }}
            />
            <Button
              label={"Open Confirm Password"}
              onClick={async () => {
                const ok = await confirmPassword();
                console.log("ok:", ok);
              }}
            />
          </div>
        </div>
      </SearchWrapper>
      <SearchWrapper>
        <Button
          label={"Data Excel Download"}
          onClick={handleDataExcelDownload}
        />
        <Button
          label={"Open Excel Modal"}
          onClick={() => setShowBulkExcel(true)}
        />
        <Button label={"XSS Request"} onClick={handleXssRequest} />
      </SearchWrapper>
      <SearchWrapper className={"board-search"}>
        <Button
          label={"Rest Request(GET)"}
          variant={"secondary"}
          onClick={() => handleRestRequest("GET")}
        />
        <Button
          label={"Rest Request(POST)"}
          variant={"secondary"}
          onClick={() => handleRestRequest("POST")}
        />
        <Tooltip contents={["가나다", "라마바사"]} />
      </SearchWrapper>
      <SearchWrapper>
        <div className="mu-search-group">
          <div className="mu-search-row">
            <Input
              label={"Input"}
              labelClass="mu-search-label"
              tooltip={["tooltip contents1", "tooltip contents2"]}
              className="mu-search-item"
              type={"text"}
              value={sampleInput}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setSampleInput(e.target.value)
              }
            />
            <Selectbox
              label={"Selectbox-1"}
              labelClass="mu-search-label"
              className="mu-search-item"
              tooltip={"tooltip contents"}
              options={[
                { label: "sample-1", value: "sample-1" },
                { label: "sample-2", value: "sample-2" },
              ]}
              value={sampleSelect}
              optionAll
              onOptionSelect={(e: SelectboxOption) => setSampleSelect(e.value)}
            />
            <Selectbox
              label={"Selectbox-2"}
              labelClass="mu-search-label"
              className="mu-search-item"
              options={[
                { label: "sample-1", value: "sample-1" },
                { label: "sample-2", value: "sample-2" },
              ]}
              value={sampleSelect}
              onOptionSelect={(e: SelectboxOption) => setSampleSelect(e.value)}
            />
            <FilterSelectbox
              label={"Selectbox(Filter)"}
              labelClass="mu-search-label"
              className="mu-search-item"
              tooltip={"tooltip contents"}
              options={[
                { label: "sample-1", value: "sample-1" },
                { label: "sample-2", value: "sample-2" },
                { label: "sample-3", value: "sample-3" },
                { label: "sample-4", value: "sample-4" },
                { label: "sample-5", value: "sample-5" },
                { label: "sample-6", value: "sample-6" },
                { label: "sample-7", value: "sample-7" },
              ]}
              value={sampleSelectFilter}
              onOptionSelect={(e: FilterSelectboxOption) =>
                setSampleSelectFilter(e.value)
              }
            />
          </div>
        </div>
      </SearchWrapper>
      <SearchWrapper>
        <div className="mu-search-group">
          <div className="mu-search-row">
            <div className="mu-search-item gap-20">
              <Checkbox
                label={"sample-1"}
                checked={sampleCheckboxes["sample-1"]}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  setSampleCheckboxes((prev) => ({
                    ...prev,
                    "sample-1": e.target.checked,
                  }))
                }
              />
              <Checkbox
                label={"sample-2"}
                checked={sampleCheckboxes["sample-2"]}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  setSampleCheckboxes((prev) => ({
                    ...prev,
                    "sample-2": e.target.checked,
                  }))
                }
              />
            </div>
            <div className="mu-search-item gap-20">
              <Radio
                label={"sample-1"}
                name={"sample-radio"}
                value={"sample-1"}
                checked={sampleRadio === "sample-1"}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  setSampleRadio(e.target.value)
                }
                variant="button"
              />
              <Radio
                label={"sample-2"}
                name={"sample-radio"}
                value={"sample-2"}
                checked={sampleRadio === "sample-2"}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  setSampleRadio(e.target.value)
                }
              />
            </div>
            <DatePicker
              label={"Date"}
              tooltip={"tooltip contents"}
              value={sampleDate}
              onChange={(e: Date) => setSampleDate(e)}
              timeUnits={["hour", "minute", "second"]}
            />
          </div>
        </div>
        <div className="mu-search-btn">
          <Button
            label={"Search"}
            variant={"primary"}
            icon={"search"}
            onClick={handleSearch}
          />
        </div>
      </SearchWrapper>

      <SearchWrapper>
        <div className="mu-search-group">
          <div className="mu-search-row">
            <p>Button - Primary</p>
            <Button label={"조회"} variant={"primary"} />
            <Button
              label={"조회"}
              variant={"primary"}
              icon={"search"}
              iconPosition={"left"}
            />
          </div>
          <div className="mu-search-row">
            <p>Button - Secondary</p>
            <Button label={"Excel 저장"} variant={"secondary"} />
            <Button
              label={"Excel 저장"}
              variant={"secondary"}
              icon={"down"}
              iconPosition={"left"}
            />
          </div>
          <div className="mu-search-row">
            <p>Button - Default</p>
            <Button label={"기본"} />
            <Button label={"기본"} icon={"down"} iconPosition={"left"} />
          </div>
        </div>
      </SearchWrapper>

      <SearchWrapper>
        <div className="mu-search-group">
          <div className="mu-search-row">
            <DateRangePicker
              label={"TANGO 승인시간"}
              tooltip={"tooltip contents"}
              startDate={sampleRange.startDate}
              endDate={sampleRange.endDate}
              onChange={({ startDate, endDate }) => {
                setSampleRange({ startDate, endDate });
                console.log("sampleRange:", startDate, endDate);
              }}
            />
          </div>
        </div>
      </SearchWrapper>

      <Modal
        isOpen={firstModal.isOpen}
        onClose={firstModal.close}
        zIndex={1000}
        title={"First Modal"}
        footer={
          <>
            <Button label={"취소"} onClick={firstModal.close} />
            <Button
              label={"확인"}
              variant={"primary"}
              onClick={secondModal.open}
            />
          </>
        }
      >
        <p>First Modal</p>
      </Modal>

      <Modal
        isOpen={secondModal.isOpen}
        onClose={secondModal.close}
        zIndex={1001}
        title={"Second Modal"}
        width={700}
        height={550}
      >
        <p>Second Modal</p>
      </Modal>

      {showBulkExcel && (
        <BulkExcel
          uploadUrl={"/sample/uploadBulkExcel"}
          downloadUrl={"/sample/downloadBulkExcel"}
          columns={columnDefs}
          onBulkComplete={() => console.log("업로드 완료 재조회 로직 연결")}
          onBulkClose={() => setShowBulkExcel(false)}
        />
      )}
    </>
  );
};

export default Sample;
