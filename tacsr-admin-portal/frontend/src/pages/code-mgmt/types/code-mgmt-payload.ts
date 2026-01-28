import { GridPayload } from "../../../types";

export interface CodeGroupMgmtList extends GridPayload {
  searchCdGrpId?: any;
  searchUseYn?: string | null;
}

export interface CodeGroupMgmtCreate {
  grpNm: string;
  grpDesc: string;
}

export interface CodeGroupMgmtDelete {
  cdGrpId: number;
}

export interface CodeGroupMgmtModify {
  cdGrpId: number;
  grpNm: string;
  grpDesc: string;
}

export interface CodeMgmtList extends GridPayload {
  searchCdGrpId?: any;
  searchCdId?: string;
  searchCdValue?: string;
  searchUseYn?: string | null;
}

export interface CodeMgmtCreate {
  cdGrpId: number;
  cdId: string;
  cdValue: string;
  cdDesc?: string;
}

export interface CodeMgmtDelete {
  cdGrpId: number;
  cdId: string;
}

export interface CodeMgmtCdIdModify {
  cdGrpId: number;
  cdId: string;
  orgCdId: string;
}

export interface CodeMgmtModify {
  codeList: any[];
}
