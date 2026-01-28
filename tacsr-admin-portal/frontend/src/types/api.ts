export interface GetCodeList {
  codeGroup: string;
}

export interface LoginCheck {
  userId: string;
}

export interface LoginProc {
  userId: string;
  userPw: string;
  loginType: string;
}

export interface MenuAccess {
  path: string;
  menuName: string;
  actionType?: string;
  searchValue?: string;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  result: T;
  status: number;
  errorCode?: string | null;
}

export type ApiRes = ApiResponse<any>;

export interface RestUtilRes {
  map: Record<string, any>;
  resultStatusCode: number;
}
