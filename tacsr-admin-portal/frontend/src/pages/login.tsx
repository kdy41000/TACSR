import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { Button, Checkbox, Input, Radio } from "../components/ui";
import { useAuthStore, useLoadingStore, useMenuStore } from "../store";
import { useModal } from "../hooks/modal";
import { ApiRes, LoginCheck } from "../types";

const tmpCookieName: string = "_tacsLoginUserId";

const Login: React.FC = () => {
  const navigate = useNavigate();
  const { login } = useAuthStore();
  const [userId, setUserId] = useState("");
  const [userPw, setUserPw] = useState("");
  const [loginType, setLoginType] = useState("T");
  const [saveId, setSaveId] = useState(false);
  const { alert, confirm } = useModal();
  const { setLoading } = useLoadingStore();

  const setCookie = (name: string, value: string, days: number) => {
    const expires = new Date();
    expires.setDate(expires.getDate() + days);
    document.cookie = `${name}=${encodeURIComponent(
      value
    )}; expires=${expires.toUTCString()}; path=/`;
  };

  const deleteCookie = (name: string) => {
    document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;`;
  };

  const getCookie = (name: string) => {
    const value = `; ${document.cookie}`;
    const parts = value.split(`; ${name}=`);
    if (parts.length === 2)
      return decodeURIComponent(parts.pop()!.split(";").shift()!);
    return "";
  };

  useEffect(() => {
    const cookieUserId = getCookie(tmpCookieName);
    if (cookieUserId) {
      setUserId(cookieUserId);
      setSaveId(true);
    }
  }, []);

  const handleLogin = async () => {
    if (!userId || !userPw) {
      await alert("아이디와 비밀번호를 입력해주세요.", "알림");
      return;
    }

    try {
      const params: LoginCheck = {
        userId,
      };
      const checkRes = await axios.post<ApiRes>(
        "/api/login/loginCheck",
        params
      );
      if (!checkRes.data.result) {
        if (!(await confirm("기존 접속을 끊고 다시 접속 하시겠습니까?")))
          return;
      }

      if (saveId) setCookie(tmpCookieName, userId, 7);
      else deleteCookie(tmpCookieName);
      setLoading(true);
      const result = await login(userId, userPw, loginType);
      setLoading(false);
      if (result && result.success) {
        await useMenuStore.getState().fetchMenus();
        const menuList = [...useMenuStore.getState().menus];

        navigate(menuList[0].path, { replace: true });
      } else {
        if (result.message) await alert(result.message);
        else await alert("로그인 실패");
      }
    } catch (err: any) {
      console.error(err);
      setLoading(false);
      await alert("로그인 중 오류가 발생했습니다.");
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleLogin();
    }
  };

  return (
    <div className="login-wrap">
      <div className="login-visual"></div>
      <div className="login-content">
        <div className="login-logo">
          <h2>T-ACS</h2>
          <p></p>
        </div>

        <div className="login-form">
          <div className="login-type">
            <Radio
              label={"SSO"}
              name={"loginType"}
              value={"T"}
              checked={loginType === "T"}
              onChange={(e: any) => setLoginType(e.target.value)}
            />
            <Radio
              label={"LOCAL"}
              name={"loginType"}
              value={"L"}
              checked={loginType === "L"}
              onChange={(e: any) => setLoginType(e.target.value)}
            />
          </div>
          <div className="login-info">
            <Input
              label={"ID"}
              name={"userId"}
              placeholder="Enter your ID"
              labelClass="login-label"
              value={userId}
              onChange={(e) => setUserId(e.target.value)}
              onKeyDown={handleKeyPress}
            />
            <Input
              type={"password"}
              name={"userPw"}
              label={"Password"}
              labelClass="login-label"
              placeholder="Enter your password"
              value={userPw}
              onChange={(e) => setUserPw(e.target.value)}
              onKeyDown={handleKeyPress}
            />
            <Checkbox
              label={"아이디 저장"}
              checked={saveId}
              onChange={(e) => setSaveId(e.target.checked)}
            />
          </div>
          <Button label={"로그인"} variant="primary" onClick={handleLogin} />
        </div>
      </div>
    </div>
  );
};

export default Login;
