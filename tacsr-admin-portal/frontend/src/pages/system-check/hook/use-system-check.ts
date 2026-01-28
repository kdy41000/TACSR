import { useState } from "react";
import { $axios } from "../../../api";
import { useModal } from "../../../hooks/modal";
import { useCommonStore } from "../../../store";
import { SystemCheckDetailInfo } from "../types/detail-info";
import { GetDetailInfo, RequestApi } from "../types/system-check-payload";
import { ApiRes, RestUtilRes } from "../../../types";

export const useSystemCheck = () => {
  const { alert } = useModal();
  const codeStore = useCommonStore();
  const [detailInfo, setDetailInfo] = useState<SystemCheckDetailInfo>();
  const [host, setHost] = useState<string | null>("");
  const [inputId, setInputId] = useState<string>("");
  const [inputPwd, setInputPwd] = useState<string>("");
  const [userPwdEx, setUserPwdEx] = useState<string>("");
  const [userPwd, setUserPwd] = useState<string>("");

  const [tokenId, setTokenId] = useState<string>("");
  const [ssoLogin, setSsoLogin] = useState<string>("");
  const [tokenVerify, setTokenVerify] = useState<string>("");
  const [ssoLogout, setSsoLogout] = useState<string>("");

  const [ssoLoginRes, setSsoLoginRes] = useState<string>("");
  const [tokenVerifyRes, setTokenVerifyRes] = useState<string>("");
  const [ssoLogoutRes, setSsoLogoutRes] = useState<string>("");

  const encryptSHA512 = async (payload: string) => {
    const encoder = new TextEncoder();
    const data = encoder.encode(payload);
    const hashBuffer = await crypto.subtle.digest("SHA-512", data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const hashHex = hashArray
      .map((x) => x.toString(16).padStart(2, "0"))
      .join("");
    return hashHex;
  };

  const handleChangeHost = async () => {
    setInputId("");
    setInputPwd("");
    setUserPwdEx("");
    setUserPwd("");
    const params: GetDetailInfo = {
      cdId: host,
    };
    const response = await $axios.post<ApiRes>(
      "/systemCheck/getDetailInfo",
      params
    );
    if (response.data.success) {
      setDetailInfo(response.data.result);
      if (response.data.result?.defaultLoginId)
        setInputId(response.data.result?.defaultLoginId);
    }
  };

  const runEnc = async () => {
    setUserPwdEx("");
    setUserPwd("");

    const retUserPwdEx = await encryptSHA512(inputPwd);
    const retUserPwd = await encryptSHA512(inputPwd + inputId);

    setUserPwdEx(retUserPwdEx);
    setUserPwd(retUserPwd);

    return { retUserPwdEx, retUserPwd };
  };

  const handleCreateSsoLoginScript = async () => {
    const { retUserPwd, retUserPwdEx } = await runEnc();
    const hostUrl = detailInfo?.url;
    const systemId = detailInfo?.systemId;

    let str = `curl -k -X POST ${hostUrl}/tango-common-sso/sso/login`;
    str += "\\\n";
    str += '-H "Content-Type: application/json" ';
    str += "\\\n";
    str += "-d " + "'" + "{";
    str += "\n";
    str += '"systmId": "' + systemId + '",';
    str += "\n";
    str += '"userId": "' + inputId + '", ';
    str += "\n";
    str += '"userPwd": "' + retUserPwd + '", ';
    str += "\n";
    str += '"userPwdEx": "' + retUserPwdEx + '"';
    str += "\n";
    str += "}" + "'";

    setSsoLogin(str);
  };

  const handleCreateTokenVerifyScript = async () => {
    await runEnc();
    const hostUrl = detailInfo?.url;
    const systemId = detailInfo?.systemId;
    const token = tokenId.replace(/"/g, "");
    let str = `curl -k -X POST ${hostUrl}/tango-common-sso/sso/token/verify`;
    str += "\\\n";
    str += '-H "Content-Type: application/json" ';
    str += "\\\n";
    str += "-d " + "'" + "{";
    str += "\n";
    str += '"systmId": "' + systemId + '",';
    str += "\n";
    str += '"tokenId": "' + token + '", ';
    str += "}" + "'";

    setTokenVerify(str);
  };

  const handleCreateLogoutScript = async () => {
    await runEnc();
    const hostUrl = detailInfo?.url;
    const systemId = detailInfo?.systemId;
    const token = tokenId.replace(/"/g, "");
    let str = `curl -k -X POST ${hostUrl}/tango-common-sso/sso/sso/logout`;
    str += "\\\n";
    str += '-H "Content-Type: application/json" ';
    str += "\\\n";
    str += "-d " + "'" + "{";
    str += "\n";
    str += '"systmId": "' + systemId + '",';
    str += "\n";
    str += '"tokenId": "' + token + '", ';
    str += "}" + "'";
    setSsoLogout(str);
  };

  const handleRequest = async (flag: string) => {
    if (inputPwd === "") {
      alert("패스워드를 입력해주세요.");
      return;
    }
    await runEnc();
    const hostUrl = detailInfo?.url;
    const systemId = detailInfo?.systemId;
    const token = tokenId.replace(/"/g, "");
    const param: RequestApi = { url: "" as string, body: {} as any };
    if (flag === "SSO_LOGIN") {
      param.url = `${hostUrl}/tango-common-sso/sso/login`;
      param.body.systmId = systemId;
      param.body.userId = inputId;
      param.body.userPwd = userPwd;
      param.body.userPwdEx = userPwdEx;
    } else if (flag === "TOKEN_VERIFY") {
      param.url = `${hostUrl}/tango-common-sso/sso/token/verify`;
      param.body.systmId = systemId;
      param.body.tokenId = token;
    } else {
      param.url = `${hostUrl}/tango-common-sso/sso/logout`;
      param.body.systmId = systemId;
      param.body.tokenId = token;
    }

    const res = await $axios.post<RestUtilRes>(
      "/systemCheck/requestApi",
      param
    );
    if (res.data.resultStatusCode === 200) {
      const jsonStr = JSON.stringify(res.data.map, null, 2);
      if (flag === "SSO_LOGIN") setSsoLoginRes(jsonStr);
      else if (flag === "TOKEN_VERIFY") setTokenVerifyRes(jsonStr);
      else setSsoLogoutRes(jsonStr);
    } else {
      alert("오류가 발생하였습니다.");
    }
  };

  return {
    codeStore,
    detailInfo,
    host,
    setHost,
    inputId,
    setInputId,
    inputPwd,
    setInputPwd,
    userPwdEx,
    setUserPwdEx,
    userPwd,
    setUserPwd,
    tokenId,
    setTokenId,
    ssoLogin,
    setSsoLogin,
    tokenVerify,
    setTokenVerify,
    ssoLogout,
    setSsoLogout,
    ssoLoginRes,
    setSsoLoginRes,
    tokenVerifyRes,
    setTokenVerifyRes,
    ssoLogoutRes,
    setSsoLogoutRes,
    handleChangeHost,
    handleCreateSsoLoginScript,
    handleCreateTokenVerifyScript,
    handleCreateLogoutScript,
    handleRequest,
    runEnc,
  };
};
