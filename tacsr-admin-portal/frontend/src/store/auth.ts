import { create } from "zustand";
import axios from "axios";
import { ApiRes, LoginProc } from "../types";

interface UserInfo {
  userId: string;
  userNm?: string;
  auth?: string;
  authNm?: string;
}

interface AuthState {
  authenticated: boolean | null;
  userInfo: UserInfo | null;
  setAuthenticated: (value: boolean) => void;
  setUserInfo: (user: UserInfo | null) => void;
  validateToken: () => Promise<boolean>;
  login: (
    userId: string,
    userPw: string,
    loginType: string
  ) => Promise<Record<string, any>>;
  logout: () => Promise<void>;
}

const getAuthName = (auth?: string): string => {
  switch (auth) {
    case "1":
      return "시스템 관리자";
    case "2":
      return "관리자";
    case "3":
      return "작업자";
    default:
      return "일반";
  }
};

export const useAuthStore = create<AuthState>((set) => ({
  authenticated: null,
  userInfo: null,

  setAuthenticated: (value) => set({ authenticated: value }),
  setUserInfo: (user) => {
    if (user) {
      set({
        userInfo: {
          ...user,
          authNm: getAuthName(user.auth),
        },
      });
    } else {
      set({ userInfo: null });
    }
  },

  validateToken: async () => {
    try {
      const response = await axios.post(
        "/api/login/validateToken",
        {},
        { withCredentials: true }
      );

      if (response.data?.success) {
        const result = response.data?.result;
        set({
          authenticated: true,
          userInfo: {
            ...result,
            authNm: getAuthName(result.auth),
          },
        });
        return true;
      } else {
        set({ authenticated: false, userInfo: null });
        return false;
      }
    } catch {
      set({ authenticated: false, userInfo: null });
      return false;
    }
  },

  login: async (userId: string, userPw: string, loginType: string) => {
    try {
      const params: LoginProc = {
        userId,
        userPw,
        loginType,
      };
      const response = await axios.post<ApiRes>("/api/login/loginProc", params);
      if (response.data?.success) {
        const result = response.data.result ?? {};
        set({
          authenticated: true,
          userInfo: {
            ...result,
            authNm: getAuthName(result.auth),
          },
        });
        return { success: true };
      } else {
        set({ authenticated: false, userInfo: null });
        return { success: false, message: response.data.message };
      }
    } catch (e) {
      console.error("login error", e);
      set({ authenticated: false, userInfo: null });
      return { success: false };
    }
  },

  logout: async () => {
    try {
      await axios.post<ApiRes>(
        "/api/login/logout",
        {},
        { withCredentials: true }
      );
    } catch (e) {
      console.error("logout error", e);
    }
  },
}));
