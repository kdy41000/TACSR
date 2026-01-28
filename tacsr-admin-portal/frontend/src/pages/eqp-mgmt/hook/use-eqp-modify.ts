import { useEffect, useState, useCallback } from "react";
import { useCommonStore } from "../../../store";
import { useModal } from "../../../hooks/modal";

export const useEqpModify = () => {
  const codeStore = useCommonStore();
  const { alert } = useModal();
  const [status, setStatus] = useState<string>("C");
  const [eqpId, setEqpId] = useState<string>("");
  const [eqpTypCd, setEqpTypCd] = useState<string | null>("");
  const [selectLevel, setSelectedLevel] = useState<string | null>("");
  const [level, setLevel] = useState<string>("");
  const [emsNm, setEmsNm] = useState<string>("");
  const [emsIp, setEmsIp] = useState<string>("");
  const [eqpNm, setEqpNm] = useState<string>("");
  const [emsEqpId, setEmsEqpId] = useState<string | null>("");
  const [eqpEmsNm, setEqpEmsNm] = useState<string>("");
  const [repIpAddr, setRepIpAddr] = useState<string>("");
  const [repIpAddr1, setRepIpAddr1] = useState<string>("");
  const [repIpAddr2, setRepIpAddr2] = useState<string>("");
  const [repIpAddr3, setRepIpAddr3] = useState<string>("");
  const [repIpAddr4, setRepIpAddr4] = useState<string>("");
  const [repIpAddr5, setRepIpAddr5] = useState<string>("");
  const [srvcNetCd, setSrvcNetCd] = useState<string | null>("");
  const [mnftBpId, setMnftBpId] = useState<string | null>("");
  const [splyBpId, setSplyBpId] = useState<string | null>("");
  const [eqpClId, setEqpClId] = useState<string | null>("");
  const [eqpClNm, setEqpClNm] = useState<string>("");
  const [mtsoId, setMtsoId] = useState<string | null>("");
  const [mtsoNm, setMtsoNm] = useState<string>("");

  useEffect(() => {
    setEmsEqpId("");
    setEmsNm("");
    setEmsIp("");
    setLevel("");

    if (eqpTypCd === "EMS") {
      setLevel("1");
      setSelectedLevel("LEVEL-1");
    }
  }, [eqpTypCd, status]);

  const handlOnInitData = useCallback((payload?: any) => {
    if (payload) {
      setStatus("U");
      setEqpId(payload.eqpId);
      setEqpTypCd(payload.eqpTypCd === "EMS" ? "EMS" : "NE");
      if (payload.eqpTypCd === "EMS") {
        if (payload.level === "1") {
          setSelectedLevel("LEVEL-1");
        } else {
          setSelectedLevel("LEVEL-2");
        }
      }
      setLevel(payload.level || "");
      setEmsNm(payload.emsNm || "");
      setEmsIp(payload.emsIp || "");
      setEmsEqpId(payload.emsId || "");
      setEqpNm(payload.eqpNm || "");
      setEqpEmsNm(payload.eqpEmsNm || "");
      setRepIpAddr(payload.repIpAddr || "");
      setRepIpAddr1(payload.repIpAddr1 || "");
      setRepIpAddr2(payload.repIpAddr2 || "");
      setRepIpAddr3(payload.repIpAddr3 || "");
      setRepIpAddr4(payload.repIpAddr4 || "");
      setRepIpAddr5(payload.repIpAddr5 || "");
      setSrvcNetCd(payload.srvcNetCd || "");
      setSplyBpId(payload.splyBpId || "");
      setMnftBpId(payload.mnftBpId || "");
      setEqpClId(payload.eqpClId || "");
      setEqpClNm(payload.eqpClNm || "");
      setMtsoId(payload.mtsoId || "");
      setMtsoNm(payload.mtsoNm || "");
    } else {
      setStatus("C");
      setEqpId("");
      setEqpTypCd("NE");
      setLevel("");
      setEmsNm("");
      setEmsIp("");
      setEmsEqpId("");
      setEqpNm("");
      setEqpEmsNm("");
      setRepIpAddr("");
      setRepIpAddr1("");
      setRepIpAddr2("");
      setRepIpAddr3("");
      setRepIpAddr4("");
      setRepIpAddr5("");
      setSrvcNetCd("");
      setSplyBpId("");
      setMnftBpId("");
      setEqpClId("");
      setEqpClNm("");
      setMtsoId("");
      setMtsoNm("");
    }
  }, []);

  const handleOnSelected = useCallback((payload: any) => {
    if (!payload) return;
    setEmsNm(payload.eqpNm);
    setEmsIp(payload.repIpAddr);
    setEmsEqpId(payload.eqpId);
    setLevel(String(Number(payload.level) + 1));
    setSrvcNetCd(payload.srvcNetCd);
    setMnftBpId(payload.mnftBpId);
    setSplyBpId(payload.splyBpId);
    setMtsoId(payload.mtsoId);
    setMtsoNm(payload.mtsoNm);
  }, []);

  const handleValidAlert = useCallback(
    (val: any, itemNm: string, actNm: string) => {
      if (!val) {
        alert(`${itemNm}을(를) ${actNm}"해 주세요.`);
        return false;
      }
      return true;
    },
    [alert]
  );

  const handleOnReturParam = useCallback(() => {
    if (!handleValidAlert(eqpTypCd, "장비타입", "선택")) return false;
    if (!handleValidAlert(eqpNm, "장비명", "입력")) return false;
    if (!handleValidAlert(eqpEmsNm, "EMS 장비명", "입력")) return false;
    if (!handleValidAlert(repIpAddr, "장비 IP", "입력")) return false;
    if (!handleValidAlert(srvcNetCd, "서비스망", "선택")) return false;
    if (!handleValidAlert(mnftBpId, "제조협력업체", "선택")) return false;
    if (!handleValidAlert(splyBpId, "공급협력업체", "선택")) return false;
    if (!handleValidAlert(eqpClId, "장비군", "선택")) return false;
    if (!handleValidAlert(mtsoId, "국사", "선택")) return false;

    const param = {
      status,
      eqpTypCd,
      emsEqpId:
        eqpTypCd === "EMS" && selectLevel === "LEVEL-1" ? null : emsEqpId,
      eqpNm,
      eqpEmsNm,
      repIpAddr,
      repIpAddr1,
      repIpAddr2,
      repIpAddr3,
      repIpAddr4,
      repIpAddr5,
      srvcNetCd,
      mnftBpId,
      splyBpId,
      eqpClId,
      eqpClNm,
      mtsoId,
      mtsoNm,
      eqpSclId: eqpClId,
      level:
        eqpTypCd === "EMS" ? (selectLevel === "LEVEL-1" ? "1" : "2") : null,
    };
    if (param.eqpTypCd !== "EMS") {
      param.eqpTypCd = param.eqpClNm;
    }
    if (status === "U") {
      (param as any).eqpId = eqpId;
    }

    return param;
  }, [
    eqpClNm,
    mtsoNm,
    status,
    eqpId,
    emsEqpId,
    eqpClId,
    eqpEmsNm,
    eqpNm,
    eqpTypCd,
    selectLevel,
    handleValidAlert,
    mnftBpId,
    mtsoId,
    repIpAddr,
    repIpAddr1,
    repIpAddr2,
    repIpAddr3,
    repIpAddr4,
    repIpAddr5,
    splyBpId,
    srvcNetCd,
  ]);

  return {
    codeStore,
    eqpId,
    eqpTypCd,
    setEqpTypCd,
    selectLevel,
    setSelectedLevel,
    level,
    setLevel,
    emsNm,
    setEmsNm,
    emsIp,
    setEmsIp,
    eqpNm,
    setEqpNm,
    eqpEmsNm,
    setEqpEmsNm,
    repIpAddr,
    setRepIpAddr,
    repIpAddr1,
    setRepIpAddr1,
    repIpAddr2,
    setRepIpAddr2,
    repIpAddr3,
    setRepIpAddr3,
    repIpAddr4,
    setRepIpAddr4,
    repIpAddr5,
    setRepIpAddr5,
    srvcNetCd,
    setSrvcNetCd,
    mnftBpId,
    setMnftBpId,
    splyBpId,
    setSplyBpId,
    eqpClId,
    setEqpClId,
    setEqpClNm,
    mtsoId,
    setMtsoId,
    setMtsoNm,
    handlOnInitData,
    handleOnSelected,
    handleOnReturParam,
  };
};
