import React, { useEffect } from "react";
import { Button, Input, Selectbox, Textarea } from "../../components/ui";
import { SelectboxOption } from "../../types";
import { useSystemCheck } from "./hook/use-system-check";

const SystemCheck: React.FC = () => {
  const {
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
    tokenVerifyRes,
    ssoLogoutRes,
    handleChangeHost,
    handleCreateSsoLoginScript,
    handleCreateTokenVerifyScript,
    handleCreateLogoutScript,
    handleRequest,
    runEnc,
  } = useSystemCheck();

  useEffect(() => {
    const fetchCodes = async () => {
      await codeStore.fetchCodeList("SSO_LIST");
      const ssoLists = codeStore.codes["SSO_LIST"] ?? [];
      if (ssoLists.length > 0) setHost(ssoLists[0].value);
    };

    fetchCodes();
  }, [codeStore]);

  useEffect(() => {
    if (host) handleChangeHost();
  }, [host]);

  return (
    <div className="step-container">
      <div className="step-wrap">
        <ul className="step-list">
          <li>
            <h4 className="step-title">Host 선택</h4>
            <div className="step-content">
              <div className="step-content-group">
                <Selectbox
                  label={"Host"}
                  labelClass="step-content-label"
                  options={codeStore.codes["SSO_LIST"] ?? []}
                  value={host}
                  onOptionSelect={(e: SelectboxOption) => setHost(e.value)}
                />
                <Button
                  label={"초기화"}
                  icon={"reset"}
                  iconPosition={"left"}
                  className="mu-btn-negative"
                  onClick={handleChangeHost}
                />
              </div>
            </div>
          </li>
          <li>
            <h4 className="step-title">
              계정 입력({detailInfo?.profile ?? ""})
            </h4>
            <div className="step-content">
              <div className="step-content-group">
                <div className="step-content-item">
                  <Input
                    type="text"
                    label="TANGO ID"
                    labelClass="step-content-label"
                    className="step-content-input"
                    value={inputId}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                      setInputId(e.target.value)
                    }
                  />
                  <Input
                    type="password"
                    label="TANGO PW"
                    labelClass="step-content-label"
                    className="step-content-input"
                    value={inputPwd}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                      setInputPwd(e.target.value)
                    }
                    onKeyDown={(e: React.KeyboardEvent) => {
                      if (e.key === "Enter") runEnc();
                    }}
                  />
                </div>
              </div>
              <div className="step-content-group">
                <div className="step-content-item flex-column">
                  <Input
                    type="text"
                    label="UserPwdEx"
                    labelClass="step-content-label"
                    className="step-content-input"
                    value={userPwdEx}
                    readOnly
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                      setUserPwdEx(e.target.value)
                    }
                  />
                  <Input
                    type="text"
                    label="UserPwd"
                    labelClass="step-content-label"
                    className="step-content-input"
                    value={userPwd}
                    readOnly
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                      setUserPwd(e.target.value)
                    }
                  />
                </div>
              </div>
            </div>
          </li>
          <li>
            <h4 className="step-title">로그인 스크립트</h4>
            <div className="step-content">
              <div className="step-content-group">
                <h5 className="step-content-title">로그인 스크립트</h5>
                <div className="step-content-item flex-column indent">
                  <div className="mu-heading">
                    <h6 className="mu-heading-subtitle">요청</h6>
                    <div className="mu-heading-options">
                      <Button
                        label={"생성"}
                        icon={"plus"}
                        iconPosition={"left"}
                        onClick={handleCreateSsoLoginScript}
                      />
                    </div>
                  </div>
                  <Textarea
                    className="step-content-input"
                    value={ssoLogin}
                    onChange={(e: string) => setSsoLogin(e)}
                  />
                </div>
                <div className="step-content-item flex-column indent">
                  <div className="mu-heading">
                    <h6 className="mu-heading-subtitle">생성</h6>
                    <div className="mu-heading-options">
                      <Button
                        label={"실행"}
                        variant={"primary"}
                        icon={"play"}
                        iconPosition={"left"}
                        onClick={() => handleRequest("SSO_LOGIN")}
                      />
                    </div>
                  </div>
                  <Textarea
                    className="step-content-input"
                    value={ssoLoginRes}
                  />
                </div>
              </div>
            </div>
          </li>
          <li>
            <h4 className="step-title">토큰 관련 스크립트</h4>
            <div className="step-content">
              <div className="step-content-group">
                <div className="step-content-item">
                  <Input
                    label={"토큰"}
                    labelClass="step-content-label"
                    className="step-content-input"
                    value={tokenId}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                      setTokenId(e.target.value)
                    }
                  />
                </div>
              </div>
              <div className="step-content-group">
                <h5 className="step-content-title">토큰 스크립트</h5>
                <div className="step-content-item flex-column indent">
                  <div className="mu-heading">
                    <h6 className="mu-heading-subtitle">요청</h6>
                    <div className="mu-heading-options">
                      <Button
                        label={"생성"}
                        icon={"plus"}
                        iconPosition={"left"}
                        onClick={handleCreateTokenVerifyScript}
                      />
                    </div>
                  </div>
                  <Textarea
                    className="step-content-input"
                    value={tokenVerify}
                    onChange={(e: string) => setTokenVerify(e)}
                  />
                </div>
                <div className="step-content-item flex-column indent">
                  <div className="mu-heading">
                    <h6 className="mu-heading-subtitle">응답</h6>
                    <div className="mu-heading-options">
                      <Button
                        label={"실행"}
                        variant={"primary"}
                        icon={"play"}
                        iconPosition={"left"}
                        onClick={() => handleRequest("TOKEN_VERIFY")}
                      />
                    </div>
                  </div>
                  <Textarea
                    className="step-content-input"
                    value={tokenVerifyRes}
                  />
                </div>
              </div>
              <div className="step-content-group">
                <h5 className="step-content-title">로그아웃 스크립트</h5>
                <div className="step-content-item flex-column indent">
                  <div className="mu-heading">
                    <h6 className="mu-heading-subtitle">요청</h6>
                    <div className="mu-heading-options">
                      <Button
                        label={"생성"}
                        icon={"plus"}
                        iconPosition={"left"}
                        onClick={handleCreateLogoutScript}
                      />
                    </div>
                  </div>
                  <Textarea
                    className="step-content-input"
                    value={ssoLogout}
                    onChange={(e: string) => setSsoLogout(e)}
                  />
                </div>
                <div className="step-content-item flex-column indent">
                  <div className="mu-heading">
                    <h6 className="mu-heading-subtitle">응답</h6>
                    <div className="mu-heading-options">
                      <Button
                        label={"실행"}
                        variant={"primary"}
                        icon={"play"}
                        iconPosition={"left"}
                        onClick={() => handleRequest("SSO_LOGOUT")}
                      />
                    </div>
                  </div>
                  <Textarea
                    className="step-content-input"
                    value={ssoLogoutRes}
                  />
                </div>
              </div>
            </div>
          </li>
        </ul>
      </div>
    </div>
  );
};

export default SystemCheck;
