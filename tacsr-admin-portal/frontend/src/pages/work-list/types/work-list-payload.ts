import { GridPayload } from "../../../types";

export interface TangoStatisticList {
  startDate: string;
  endDate: string;
}

export interface TangoHistoryList extends GridPayload {
  searchEmsExpStatCds?: string[] | null;
  searchDomainCd?: string | null;
  startDate?: string;
  endDate?: string;
}

export interface DownloadExcelTangoHistory {
  searchEmsExpStatCds?: string[] | null;
  searchDomainCd?: string | null;
  startDate?: string;
  endDate?: string;
}

export interface TacsStatisticList {
  searchDateType: string | null;
  startDate: string;
  endDate: string;
}

export interface TacsHistoryList extends GridPayload {
  searchDateType?: string | null;
  searchEmsExpStatCds?: string[] | null;
  searchDomainCd?: string | null;
  searchWorkId?: string;
  searchWorkNm?: string;
  startDate?: string;
  endDate?: string;
}

export interface DownloadExcelTacsHistory {
  searchDateType?: string | null;
  searchEmsExpStatCds?: string[] | null;
  searchDomainCd?: string | null;
  searchWorkId?: string;
  searchWorkNm?: string;
  startDate?: string;
  endDate?: string;
}

export interface TacsHistoryEqpList extends GridPayload {
  workId: string;
  workStaDate: string;
  workEndDate: string;
  idx: number;
}
