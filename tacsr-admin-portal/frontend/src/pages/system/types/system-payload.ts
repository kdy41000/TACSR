import { GridPayload } from "../../../types";

export interface SystemList extends GridPayload {
  searchMtsoId?: string | null;
  searchEqpClId?: string;
  searchEqpInfo?: string;
  searchConnYn?: string | null;
  searchExpFuncUseYn?: string | null;
}

export interface DownloadExcelSystemList {
  searchMtsoId?: string | null;
  searchEqpClId?: string;
  searchEqpInfo?: string;
  searchConnYn?: string | null;
  searchExpFuncUseYn?: string | null;
}

export interface UpdateExpFuncUseYn {
  expFuncUseYn?: string;
  eqpId?: string;
}

export interface MakeKey {
  eqpId?: string;
  repIpAddr?: string;
}

export interface DeleteKey {
  eqpId?: string;
  workMqNm?: string;
  realMqNm?: string;
}

export interface SystemHistoryList extends GridPayload {
  lnkgEqpIp?: string;
  startDate?: string;
  endDate?: string;
}
