import { GridPayload } from "../../../types";

export interface ApiKeyList extends GridPayload {
  startDate: string;
  endDate: string;
  searchDateAll?: boolean;
  searchEqpEmsNm?: string;
  searchEmsIp?: string;
  searchActiveYn?: string | null;
  searchDelYn?: string | null;
}

export interface DownloadExcelApiKeyList {
  startDate: string;
  endDate: string;
  searchDateAll?: boolean;
  searchEqpEmsNm?: string;
  searchEmsIp?: string;
  searchActiveYn?: string | null;
  searchDelYn?: string | null;
}

export interface GetEqpEmsNm {
  emsIp: string;
}

export interface ApiKeyCreate {
  eqpId: string;
  activeYn: string;
  ttlExpDtm: string;
}

export interface ActiveYnUpdate {
  mgrId: string;
  activeYn: string;
}

export interface TtlExpDtmUpdate {
  mgrId: string;
  ttlExpDtm: string;
}

export interface ApiKeyDelete {
  mgrId: string;
}
