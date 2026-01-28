export interface FieldConfig {
  key: string;
  label: string;
  colspan?: number;
  formatter?: (value: any, data?: any) => string;
  renderType?: "text" | "json-table" | "rm-approval-list";
  condition?: (data: any) => boolean;
  isHeader?: boolean;
  isJson?: boolean;
  isRmApprovalList?: boolean;
}

export interface SectionConfig {
  title?: string;
  fields: FieldConfig[];
  condition?: (data: any) => boolean;
  height?: string;
}

export const cmdTypCdRepo: Record<string, string> = {
  "001": "실행명령어",
  "002": "확인명령어",
  "003": "원복명령어",
  "101": "감시",
  "102": "차단",
  "103": "세션종료",
  "201": "허용",
  "202": "예외",
  "300": "스크립트",
  "301": "스크립트 내부 명령어 감시",
  "302": "스크립트 내부 명령어 차단",
  "303": "스크립트 허용",
  "304": "PATH 차단",
  "305": "SIZE 차단",
  "306": "SUM 차단",
  "402": "SACL 차단",
  "501": "Account 감시",
  "502": "Account 차단",
  "503": "root 감시",
  "504": "root 차단",
  "601": "Alias 감시",
  "602": "Alias 차단",
  "701": "Link 감시",
  "702": "Link 차단",
  "801": "File 감시",
};

export const rtAprvStatRepo: Record<string, string> = {
  N: "대기",
  A: "승인",
  R: "반려",
};

export const commonSection: SectionConfig = {
  fields: [
    { key: "evntTypValue", label: "감사 구분", colspan: 3 },
    { key: "evntDtm", label: "TACS 수신시간" },
    { key: "srcEvntDtm", label: "원천 이벤트시간" },
    { key: "lnkgDmnDivValue", label: "도메인" },
    { key: "lnkgTypValue", label: "EMS 구분" },
    { key: "lnkgEqpNm", label: "EMS 명" },
    { key: "lnkgEqpIp", label: "EMS IP" },
    {
      key: "workUserId",
      label: "작업자 ID",
      formatter: (value, data) => {
        if (data?.evntTypCd === "07" || data?.evntTypCd === "08") {
          return data.rtAprvReqId || "-";
        } else if (data?.evntTypCd === "09") {
          return data.accOprrId || "-";
        } else if (data?.evntTypCd === "11") {
          return data.rmOprrId || "-";
        }
        return value || "-";
      },
    },
  ],
};

export const conditionalSections: Record<string, SectionConfig> = {
  "1": {
    fields: [
      {
        key: "authTypCd",
        label: "로그인 구분",
        colspan: 3,
        formatter: (value) => (value === "T" ? "TANGO SSO" : "LOCAL"),
      },
    ],
  },
  "3": {
    fields: [
      { key: "workNm", label: "작업명", colspan: 3 },
      { key: "workId", label: "작업 번호" },
      { key: "unqIdntNo", label: "고유식별번호" },
      { key: "eqpId", label: "장비 ID" },
      { key: "eqpNm", label: "장비명" },
      { key: "eqpIp", label: "장비 IP" },
      {
        key: "cmdTypCd",
        label: "명령어 유형",
        formatter: (value) => cmdTypCdRepo[value] || value,
      },
      { key: "cmdCtt", label: "명령어 내용", colspan: 3 },
      {
        key: "cmdRst",
        label: "명령어 수행결과",
        colspan: 3,
        formatter: (value) =>
          value?.replace(/ /g, "\u00a0").replace(/\n/g, "<br/>") || "-",
      },
      {
        key: "etcItem06",
        label: "명령어 실행 시간",
        colspan: 3,
        condition: (data) => data?.lnkgDmnDivCd === "111",
        formatter: (value, data) => {
          if (value) {
            return `${value} ( ${data?.etcItem07 || ""} )`;
          }
          return "-";
        },
      },
    ],
  },
  "7": {
    fields: [
      { key: "workNm", label: "작업명", colspan: 3 },
      { key: "workId", label: "작업 번호" },
      { key: "unqIdntNo", label: "고유식별번호" },
      { key: "eqpId", label: "장비 ID" },
      { key: "eqpNm", label: "장비명" },
      { key: "eqpIp", label: "장비 IP", colspan: 3 },
      { key: "rtAprvReqId", label: "신청 ID" },
      { key: "rtAprvId", label: "승인 ID" },
      { key: "rtAprvReqKind", label: "명령어구분" },
      {
        key: "rtAprvVterm",
        label: "명령어사용 허용시간",
        formatter: (value) => (value ? `${value} (s)` : "-"),
      },
      {
        key: "rtAprvCmd",
        label: "실행명령어",
        colspan: 3,
        condition: (data) => data?.rtAprvReqKind?.toUpperCase() === "SCRIPT",
      },
      {
        key: "rtAprvCmdData",
        label: "신청명령어",
        colspan: 3,
        renderType: "json-table",
      },
    ],
  },
  "8": {
    fields: [
      { key: "workNm", label: "작업명", colspan: 3 },
      { key: "workId", label: "작업 번호" },
      { key: "unqIdntNo", label: "고유식별번호" },
      { key: "eqpId", label: "장비 ID" },
      { key: "eqpNm", label: "장비명" },
      { key: "eqpIp", label: "장비 IP" },
      { key: "rtAprvReqId", label: "신청 ID" },
      { key: "rtAprvId", label: "승인 ID" },
      { key: "rtAprvDtm", label: "승인시각" },
      {
        key: "rtAprvStat",
        label: "신청결과",
        formatter: (value) => rtAprvStatRepo[value] || value,
      },
      {
        key: "rtAprvWorkStaDtm",
        label: "작업시간",
        formatter: (value, data) =>
          `${value} ~ ${data?.rtAprvWorkEndDtm || ""}`,
      },
      {
        key: "rtAprvVterm",
        label: "명령어사용 허용시간",
        formatter: (value) => (value ? `${value} (s)` : "-"),
      },
      { key: "rtAprvReqKind", label: "명령어구분" },
      {
        key: "rtAprvCmd",
        label: "실행명령어",
        colspan: 3,
        condition: (data) => data?.rtAprvReqKind?.toUpperCase() === "SCRIPT",
      },
      {
        key: "rtAprvCmdData",
        label: "신청명령어",
        colspan: 3,
        renderType: "json-table",
      },
    ],
  },
  "9": {
    fields: [{ key: "accFuncTurn", label: "작업 권한/제어", colspan: 3 }],
  },
  "10": {
    fields: [
      { key: "rmUnqId", label: "식별 ID" },
      { key: "rmTypValue", label: "구분" },
      { key: "rmDtm", label: "작업시간", colspan: 3 },
      { key: "rmAprvId", label: "승인 ID" },
      { key: "rmAprvDtm", label: "승인 시간" },
      {
        key: "rmAprvList",
        label: "승인 대상장비",
        colspan: 3,
        renderType: "rm-approval-list",
      },
    ],
  },
  "11": {
    fields: [
      { key: "rmUnqId", label: "식별 ID" },
      { key: "rmTypValue", label: "구분" },
      { key: "rmAprvId", label: "승인 ID" },
      { key: "eqpId", label: "장비 ID" },
      { key: "eqpNm", label: "장비명" },
      { key: "eqpIp", label: "장비 IP" },
      { key: "cmdCtt", label: "명령어 내용", colspan: 3 },
      {
        key: "cmdRst",
        label: "명령어 수행결과",
        colspan: 3,
        formatter: (value) =>
          value?.replace(/ /g, "\u00a0").replace(/\n/g, "<br/>") || "-",
      },
    ],
  },
  "12": {
    fields: [
      { key: "workNm", label: "작업명", colspan: 3 },
      { key: "workId", label: "작업 번호" },
      { key: "unqIdntNo", label: "고유식별번호" },
      { key: "eqpId", label: "장비 ID" },
      { key: "eqpNm", label: "장비명" },
      { key: "eqpIp", label: "장비 IP" },
      {
        key: "cmdTypCd",
        label: "명령어 유형",
        formatter: (value) => cmdTypCdRepo[value] || value,
      },
      { key: "cmdCtt", label: "명령어 내용", colspan: 3 },
      { key: "blkRsn", label: "명령어 수행차단사유", colspan: 3 },
      {
        key: "etcItem06",
        label: "명령어 실행 시간",
        colspan: 3,
        condition: (data) => data?.lnkgDmnDivCd === "111",
        formatter: (value, data) => {
          if (value) {
            return `${value} ( ${data?.etcItem07 || ""} )`;
          }
          return "-";
        },
      },
    ],
  },
  "13": {
    fields: [
      { key: "workNm", label: "작업명", colspan: 3 },
      { key: "workId", label: "작업 번호" },
      { key: "unqIdntNo", label: "고유식별번호" },
      { key: "eqpId", label: "장비 ID" },
      { key: "eqpNm", label: "장비명" },
      { key: "eqpIp", label: "장비 IP", colspan: 3 },
    ],
  },
  "15": {
    fields: [
      { key: "workNm", label: "작업명", colspan: 3 },
      { key: "workId", label: "작업 번호" },
      { key: "unqIdntNo", label: "고유식별번호" },
      {
        key: "eqpNm",
        label: "장비명",
        formatter: (value, data) =>
          data?.eqpNm && data?.eqpId
            ? `${value}( ${data.eqpId} )`
            : value || "-",
      },
      { key: "eqpIp", label: "장비 IP" },
      { key: "rtAprvId", label: "승인 ID" },
      {
        key: "cmdTypCd",
        label: "명령어 유형",
        formatter: (value) => cmdTypCdRepo[value] || value,
      },
      { key: "cmdCtt", label: "명령어 내용", colspan: 3 },
      {
        key: "cmdRst",
        label: "명령어 수행결과",
        colspan: 3,
        formatter: (value) =>
          value?.replace(/ /g, "\u00a0").replace(/\n/g, "<br/>") || "-",
      },
    ],
  },
  "97": {
    fields: [
      { key: "workNm", label: "작업명", colspan: 3 },
      { key: "workId", label: "작업 번호" },
      { key: "unqIdntNo", label: "고유식별번호" },
      { key: "eqpId", label: "장비 ID" },
      { key: "eqpNm", label: "장비명" },
      { key: "eqpIp", label: "장비 IP" },
      {
        key: "cmdTypCd",
        label: "명령어 유형",
        formatter: (value) => cmdTypCdRepo[value] || value,
      },
      { key: "cmdCtt", label: "명령어 내용", colspan: 3 },
      {
        key: "cmdRst",
        label: "명령어 수행결과",
        colspan: 3,
        formatter: (value) =>
          value?.replace(/ /g, "\u00a0").replace(/\n/g, "<br/>") || "-",
      },
      {
        key: "etcItem06",
        label: "명령어 실행 시간",
        colspan: 3,
        formatter: (value, data) => {
          if (value) {
            return `${value} ( ${data?.etcItem07 || ""} )`;
          }
          return "-";
        },
      },
    ],
  },
  "98": {
    fields: [
      {
        key: "sectionHeader1",
        label: "로그인 이력 관련 규격",
        isHeader: true,
        colspan: 4,
      },
      {
        key: "authTypCd",
        label: "로그인 구분",
        colspan: 3,
        formatter: (value) =>
          value === "T" ? "TANGO SSO" : value === "L" ? "LOCAL" : value || "-",
      },
      {
        key: "sectionHeader2",
        label: "작업 권한/제어 기능 ON/OFF 관련 규격",
        isHeader: true,
        colspan: 4,
      },
      { key: "accFuncTurn", label: "작업 권한/제어", colspan: 3 },
      {
        key: "sectionHeader3",
        label: "작업 명령어 실행 , Secure_G/W 명령어 감시 관련 규격",
        isHeader: true,
        colspan: 4,
      },
      { key: "workNm", label: "작업명", colspan: 3 },
      { key: "workId", label: "작업 번호" },
      { key: "unqIdntNo", label: "고유식별번호" },
      { key: "eqpId", label: "장비 ID" },
      { key: "eqpNm", label: "장비명" },
      { key: "eqpIp", label: "장비 IP" },
      {
        key: "cmdTypCd",
        label: "명령어 유형",
        formatter: (value) => cmdTypCdRepo[value] || value,
      },
      { key: "cmdCtt", label: "명령어 내용", colspan: 3 },
      {
        key: "cmdRst",
        label: "명령어 수행결과",
        colspan: 3,
        formatter: (value) =>
          value ? value.replace(/ /g, "\u00a0").replace(/\n/g, "<br/>") : "-",
      },
      {
        key: "sectionHeader4",
        label: "실시간 승인 관련 규격",
        isHeader: true,
        colspan: 4,
      },
      { key: "rtAprvReqId", label: "신청 ID", colspan: 3 },
      { key: "rtAprvId", label: "승인 ID" },
      { key: "rtAprvDate", label: "승인시각" },
      {
        key: "rtAprvStat",
        label: "신청결과",
        formatter: (value) => rtAprvStatRepo[value] || value || "-",
      },
      {
        key: "rtAprvWorkStaDate",
        label: "작업시간",
        formatter: (value, data) =>
          value && data?.rtAprvWorkEndDate
            ? `${value} ~ ${data.rtAprvWorkEndDate}`
            : "-",
      },
      {
        key: "rtAprvVterm",
        label: "명령어사용 허용시간",
        formatter: (value) => (value ? `${value} (s)` : "-"),
      },
      { key: "rtAprvReqKind", label: "명령어구분" },
      {
        key: "rtAprvCmd",
        label: "실행명령어",
        colspan: 3,
        condition: (data) => data?.rtAprvReqKind?.toUpperCase() === "SCRIPT",
      },
      {
        key: "rtAprvCmdData",
        label: "신청명령어",
        colspan: 3,
        isJson: true,
      },
      {
        key: "sectionHeader5",
        label: "RM 관련 규격",
        isHeader: true,
        colspan: 4,
      },
      { key: "rmUnqId", label: "식별 ID" },
      { key: "rmTypCd", label: "구분" },
      {
        key: "rmDateUi",
        label: "작업시간",
        colspan: 3,
        formatter: (value, data) =>
          data?.rmAprvWorkStaDate && data?.rmAprvWorkEndDate
            ? `${data.rmAprvWorkStaDate} ~ ${data.rmAprvWorkEndDate}`
            : "-",
      },
      { key: "rmAprvId", label: "승인 ID" },
      { key: "rmAprvDate", label: "승인 시간" },
      {
        key: "rmAprvList",
        label: "승인 대상장비",
        colspan: 3,
        isRmApprovalList: true,
      },
    ],
  },
};

conditionalSections["2"] = { ...conditionalSections["1"] };
conditionalSections["16"] = { ...conditionalSections["3"] };
conditionalSections["14"] = { ...conditionalSections["13"] };

export const tacsConditionalSections: Record<string, SectionConfig> = {
  "101": {
    fields: [
      { key: "etcItem04", label: "수집 서버" },
      { key: "workId", label: "작업 번호" },
    ],
  },
  "102": {
    fields: [
      { key: "workId", label: "작업 번호", colspan: 3 },
      { key: "tacsLnkgRst", label: "작업정보 수신결과", colspan: 3 },
      {
        key: "tacsLnkgRsn",
        label: "원인",
        colspan: 3,
        condition: (data) => data?.tacsLnkgRst === "FAIL",
      },
    ],
  },
  "103": {
    fields: [
      { key: "workId", label: "작업 번호" },
      { key: "workUserId", label: "작업자 ID" },
    ],
  },
  "104": {
    fields: [
      { key: "workId", label: "작업 번호" },
      { key: "workUserId", label: "작업자 ID" },
      { key: "tacsLnkgRst", label: "작업정보 수신결과", colspan: 3 },
      {
        key: "tacsLnkgRsn",
        label: "원인",
        colspan: 3,
        condition: (data) => data?.tacsLnkgRst === "FAIL",
      },
    ],
  },
  "201": {
    fields: [
      { key: "workNm", label: "작업명", colspan: 3 },
      { key: "workId", label: "작업 번호" },
      { key: "unqIdntNo", label: "고유식별번호" },
      { key: "eqpNm", label: "장비명" },
      { key: "eqpIp", label: "장비 IP" },
      { key: "workUserId", label: "작업자 ID" },
      {
        key: "emsUserNm",
        label: "승인 요청자",
        formatter: (value, data) =>
          `[${data?.emsUserCompNm || ""}] ${value || ""}`,
      },
      { key: "rtAprvReqId", label: "신청 ID" },
      { key: "rtAprvId", label: "승인 ID" },
      { key: "rtAprvReqKind", label: "명령어구분" },
      { key: "rtAprvVterm", label: "명령어사용 허용시간" },
      { key: "rtAprvCmdData", label: "신청명령어" },
      { key: "rtAprvCmd", label: "실행명령어" },
    ],
  },
  "202": {
    fields: [
      { key: "workNm", label: "작업명", colspan: 3 },
      { key: "workId", label: "작업 번호" },
      { key: "unqIdntNo", label: "고유식별번호" },
      { key: "eqpNm", label: "장비명" },
      { key: "eqpIp", label: "장비 IP" },
      { key: "workUserId", label: "작업자 ID" },
      {
        key: "emsUserNm",
        label: "승인 요청자",
        formatter: (value, data) =>
          `[${data?.emsUserCompNm || ""}] ${value || ""}`,
      },
      { key: "rtAprvReqId", label: "신청 ID" },
      { key: "rtAprvId", label: "승인 ID" },
      { key: "rtAprvReqKind", label: "명령어구분" },
      { key: "rtAprvVterm", label: "명령어사용 허용시간" },
      { key: "rtAprvCmdData", label: "신청명령어" },
      { key: "rtAprvCmd", label: "실행명령어" },
      { key: "tacsLnkgRst", label: "수신결과", colspan: 3 },
      {
        key: "tacsLnkgRsn",
        label: "원인",
        colspan: 3,
        condition: (data) => data?.tacsLnkgRst === "FAIL",
      },
    ],
  },
  "203": {
    fields: [
      { key: "workNm", label: "작업명", colspan: 3 },
      { key: "workId", label: "작업 번호" },
      { key: "unqIdntNo", label: "고유식별번호" },
      { key: "eqpNm", label: "장비명" },
      { key: "eqpIp", label: "장비 IP" },
      { key: "rtAprvReqId", label: "신청 ID" },
      { key: "rtAprvId", label: "승인 ID" },
      { key: "rtAprvDtm", label: "승인시각" },
      {
        key: "rtAprvStat",
        label: "신청결과",
        formatter: (value) => rtAprvStatRepo[value] || value,
      },
      {
        key: "rtAprvWorkStaDtm",
        label: "작업시간",
        colspan: 2,
        formatter: (value, data) =>
          `${value} ~ ${data?.rtAprvWorkEndDtm || ""}`,
      },
      { key: "rtAprvReqKind", label: "명령어구분" },
      { key: "rtAprvVterm", label: "명령어사용 허용시간" },
      { key: "rtAprvCmdData", label: "신청명령어" },
      { key: "rtAprvCmd", label: "실행명령어" },
    ],
  },
  "204": {
    fields: [
      { key: "workNm", label: "작업명", colspan: 3 },
      { key: "workId", label: "작업 번호" },
      { key: "unqIdntNo", label: "고유식별번호" },
      { key: "eqpNm", label: "장비명" },
      { key: "eqpIp", label: "장비 IP" },
      { key: "rtAprvReqId", label: "신청 ID" },
      { key: "rtAprvId", label: "승인 ID" },
      { key: "rtAprvDtm", label: "승인시각" },
      {
        key: "rtAprvStat",
        label: "신청결과",
        formatter: (value) => rtAprvStatRepo[value] || value,
      },
      {
        key: "rtAprvWorkStaDtm",
        label: "작업시간",
        colspan: 2,
        formatter: (value, data) =>
          `${value} ~ ${data?.rtAprvWorkEndDtm || ""}`,
      },
      { key: "rtAprvReqKind", label: "명령어구분" },
      { key: "rtAprvVterm", label: "명령어사용 허용시간" },
      { key: "rtAprvCmdData", label: "신청명령어" },
      { key: "rtAprvCmd", label: "실행명령어" },
      { key: "tacsLnkgRst", label: "수신결과", colspan: 3 },
      {
        key: "tacsLnkgRsn",
        label: "원인",
        colspan: 3,
        condition: (data) => data?.tacsLnkgRst === "FAIL",
      },
    ],
  },
};

export const tacsCommonSection: SectionConfig = {
  fields: [
    { key: "evntTypValue", label: "감사 구분", colspan: 3 },
    { key: "evntDtm", label: "TACS 수신시간" },
    { key: "srcEvntDtm", label: "원천 이벤트시간" },
  ],
};

export const getAuditLogDetailConfig = (data: any): SectionConfig[] => {
  const sections: SectionConfig[] = [];
  const evntTypCd = data?.evntTypCd;
  const evntHeadTypValue = data?.evntHeadTypValue;

  if (evntHeadTypValue === "AUDIT_TACS") {
    sections.push(tacsCommonSection);
    if (evntTypCd && tacsConditionalSections[evntTypCd]) {
      sections.push(tacsConditionalSections[evntTypCd]);
    }
  } else {
    sections.push(commonSection);
    if (evntTypCd && conditionalSections[evntTypCd]) {
      sections.push(conditionalSections[evntTypCd]);
    }
  }

  return sections;
};
