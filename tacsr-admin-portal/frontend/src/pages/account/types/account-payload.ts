import { GridPayload } from "../../../types";

export interface LogMgmtList extends GridPayload {
  searchType?: string | null;
  searchValue?: string;
  startDate?: string;
  endDate?: string;
}

export interface StatisticsList extends GridPayload {
  searchType?: string | null;
  searchValue?: string;
  dateType?: string | null;
  startDate?: string | null;
  endDate?: string | null;
  chkUser?: boolean;
  chkMenu?: boolean;
  chkIp?: boolean;
}

export interface AccountMgmtList extends GridPayload {
  userLevel?: string | null;
  searchOrgNm?: string;
  searchType?: string | null;
  searchValue?: string;
  passYn?: string | null;
}

export interface InitLoginFailCnt {
  userId: string;
  loginFailCnt?: number;
}

export interface AccountMgmtDelete {
  userId: string;
}

export interface AccountMgmtModify {
  tacsAuth: string;
  userId: string;
}

export interface DownloadExcelAccountMgmt {
  userLevel?: string | null;
  searchOrgNm?: string;
  searchType?: string | null;
  searchValue?: string;
  passYn?: string | null;
}

export interface AuthMgmtList {
  authLevel?: string | null;
  menuName?: string;
}

export interface AuthMgmtModify {
  lists?: any[];
}
