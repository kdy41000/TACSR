import { useCallback, useEffect, useState } from "react";
import { Modal } from "../../../components/modal";
import { Button, Form, Input, Radio, DatePicker } from "../../../components/ui";
import dayjs from "dayjs";
import { $axios } from "../../../api";
import { useActionLogger } from "../../../hooks/action-logger";
import { useModal } from "../../../hooks/modal";
import { GetEqpEmsNm } from "../types/apikey-payload";

interface ApiKeyModifyModalProps {
  isOpen: boolean;
  onClose: () => void;
  onModify: (payload: any) => void;
  data?: any;
}

const ApiKeyModifyModal: React.FC<ApiKeyModifyModalProps> = ({
  isOpen,
  onClose,
  onModify,
  data = {},
}) => {
  const { alert } = useModal();
  const { action } = useActionLogger();

  const [mgrId, setMgrId] = useState<string>("");
  const [emsIp, setEmsIp] = useState<string>("");
  const [eqpEmsNm, setEqpEmsNm] = useState<string>("");
  const [eqpId, setEqpId] = useState<string>("");
  const [activeYn, setActiveYn] = useState<string>("");
  const [ttlExpDtm, setTtlExpDtm] = useState<Date>();
  const [status, setStatus] = useState<string>("C");

  const handleSave = () => {
    if (!emsIp) {
      alert("IP를 입력해 주세요");
      return false;
    }
    if (!eqpId) {
      alert("IP 적용 버튼을 클릭해 주세요");
      return false;
    }
    const param = {
      status,
      eqpId,
      activeYn,
      ttlExpDtm: dayjs(ttlExpDtm).format("YYYYMMDDHHmmss"),
    };
    if (status === "U") {
      (param as any).mgrId = String(mgrId);
    }
    onModify(param);
  };

  const handlOnInitData = useCallback((data: any) => {
    setStatus("U");
    setMgrId(data.mgrId);
    setEmsIp(data.emsIp);
    setEqpEmsNm(data.eqpEmsNm);
    setEqpId(data.eqpId);
    setActiveYn(data.activeYn);
    const parsed = dayjs(data.ttlExpDtm, "YYYY-MM-DD HH:mm:ss");
    setTtlExpDtm(parsed.isValid() ? parsed.toDate() : undefined);
  }, []);

  const handlOnResetData = useCallback((defaultIp?: string) => {
    setStatus("C");
    setEmsIp(defaultIp ?? "");
    setEqpEmsNm("");
    setEqpId("");
    setActiveYn("Y");
    const now = new Date();

    const ttlExpDtm = new Date(
      now.getFullYear(),
      now.getMonth() + 6,
      now.getDate(),
      12,
      0,
      0,
      0
    );
    setTtlExpDtm(ttlExpDtm);
  }, []);

  const handleOnEqpEmsNm = useCallback(async () => {
    const param: GetEqpEmsNm = { emsIp };
    action("list", param, async () => {
      const response = await $axios.post("/apiKey/getEqpEmsNm", param);
      if (response.data.success) {
        if (response.data.result && response.data.result.length > 0) {
          const eqpInfo = response.data.result[0];
          setEqpId(eqpInfo.eqpId);
          setEqpEmsNm(eqpInfo.eqpEmsNm);
        } else {
          alert("등록되어 있지 않은 IP 입니다.");
        }
      } else {
        alert("오류가 발생하였습니다.");
      }
    });
  }, [action, alert, emsIp]);

  useEffect(() => {
    if (isOpen) {
      if (data && data.mgrId) {
        handlOnInitData(data);
      } else {
        handlOnResetData(data?.emsIp);
      }
    }
  }, [data, isOpen, handlOnInitData, handlOnResetData]);

  useEffect(() => {
    if (!isOpen) return;
    if (status === "C" && data?.emsIp) {
      handleOnEqpEmsNm();
    }
  }, [emsIp, isOpen, status, data?.emsIp]);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      zIndex={1000}
      width={660}
      title={"API Key 등록"}
      footer={
        <>
          <Button label={"취소"} onClick={onClose} />
          <Button label={"저장"} variant={"primary"} onClick={handleSave} />
        </>
      }
    >
      <div className="mu-dialog-content">
        <Form>
          <table className="mu-formbox">
            <thead>
              <tr>
                <th>IP</th>
                <td>
                  <div className="mu-item-group">
                    <Input
                      type="text"
                      placeholder="입력해주세요."
                      value={emsIp}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                        setEmsIp(e.target.value)
                      }
                      readOnly={status === "U"}
                    />
                    {status === "C" && (
                      <Button
                        label={"적용"}
                        variant={"primary"}
                        icon={"check"}
                        iconPosition={"left"}
                        onClick={handleOnEqpEmsNm}
                      />
                    )}
                  </div>
                </td>
              </tr>
              <tr>
                <th>EMS명</th>
                <td>
                  <Input type="text" value={eqpEmsNm} readOnly />
                </td>
              </tr>
              <tr>
                <th>활성화상태 ON/OFF</th>
                <td>
                  <Radio
                    label={"ON"}
                    name={"activeYn"}
                    value={"Y"}
                    checked={activeYn === "Y"}
                    onChange={(e: any) => setActiveYn(e.target.value)}
                    disabled={status === "U"}
                  />
                  <Radio
                    label={"OFF"}
                    name={"activeYn"}
                    value={"N"}
                    checked={activeYn === "N"}
                    onChange={(e: any) => setActiveYn(e.target.value)}
                    disabled={status === "U"}
                  />
                </td>
              </tr>
              <tr>
                <th>TTL만료일</th>
                <td>
                  <DatePicker
                    value={ttlExpDtm}
                    onChange={(e: Date) => setTtlExpDtm(e)}
                    labelClass="mu-search-label-none"
                    timeUnits={["hour", "minute", "second"]}
                  />
                </td>
              </tr>
            </thead>
          </table>
        </Form>
      </div>
    </Modal>
  );
};

export default ApiKeyModifyModal;
