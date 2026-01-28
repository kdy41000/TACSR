import { GridPayload } from "../../../types";

export interface RmStatisticList {
  startDate: string;
  endDate: string;
}

export interface RmApprovalList extends GridPayload {
  searchVendorId?: string | null;
  searchEqpCl?: string;
  searchValue?: string;
  oprrId?: string;
  rmTypeCd?: string | null;
  startDate?: string;
  endDate?: string;
}

export interface RmSend {
  rmUnqId?: string;
  rmAprvList?: any;
  rmOprrId?: string;
  rmAprvWorkStaDate?: string | null;
  rmAprvWorkEndDate?: string | null;
  rmTypCd: string;
  passwd: string;
}

export interface RmHistoryList extends GridPayload {
  rmTypeCd?: string | null;
  rmStatus?: string | null;
  searchRmUnqId?: string;
  searchText?: string;
  startDate: string;
  endDate: string;
}

export interface DownloadExcelRmHistory {
  rmTypeCd?: string | null;
  rmStatus?: string | null;
  searchRmUnqId?: string;
  searchText?: string;
  startDate: string;
  endDate: string;
}
