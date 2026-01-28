import { GridPayload } from "../../../types";

export interface AuditLogList extends GridPayload {
  searchDateType: string | null;
  startDate: string;
  endDate: string;
  eventType?: string | null;
  domainType?: string | null;
  emsType?: string | null;
  emsOrEquipIp?: string;
  workUserId?: string;
  workId?: string;
}

export interface DownloadExcelAuditLog {
  searchDateType: string | null;
  startDate: string;
  endDate: string;
  eventType?: string | null;
  domainType?: string | null;
  emsType?: string | null;
  emsOrEquipIp?: string;
  workUserId?: string;
  workId?: string;
}
