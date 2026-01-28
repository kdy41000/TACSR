import { GridPayload } from "../../../types";

export interface EqpList extends GridPayload {
  searchMtsoId?: string | null;
  searchEqpClId?: string;
  searchEqpNm?: string;
  searchRepIpAddr?: string;
  searchEqpTypCd?: string;
}

export interface DownloadExcelEqpList {
  searchMtsoId?: string | null;
  searchEqpClId?: string;
  searchEqpNm?: string;
  searchRepIpAddr?: string;
  searchEqpTypCd?: string;
}

export interface CheckIp {
  eqpId?: string;
  repIpAddr: string;
  repIpAddr1?: string;
  repIpAddr2?: string;
  repIpAddr3?: string;
  repIpAddr4?: string;
  repIpAddr5?: string;
}

export interface EqpMgmtPayload {
  status: string;
  eqpTypCd: string;
  eqpNm: string;
  eqpEmsNm: string;
  eqpSclId: string;
  srvcNetCd: string;
  mnftBpId: string;
  splyBpId: string;
  repIpAddr: string;
  eqpClId: string;
  eqpClNm: string;
  mtsoId: string;
  mtsoNm: string;
  repIpAddr1?: string;
  repIpAddr2?: string;
  repIpAddr3?: string;
  repIpAddr4?: string;
  repIpAddr5?: string;
  emsEqpId?: string;
  level?: string;
}

export interface EqpMgmtDelete {
  eqpId: string;
}
