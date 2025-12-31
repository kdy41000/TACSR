import {
  AccessStatistic,
  AccountMgmt,
  AuthMgmt,
  LogMgmt,
} from "../pages/account";
import { Apikey } from "../pages/apikey";
import { AuditLog } from "../pages/audit-log";
import Code from "../pages/code-mgmt/code";
import CodeGroup from "../pages/code-mgmt/code-group";
import { EqpMgmt } from "../pages/eqp-mgmt";
import { Monitoring } from "../pages/monitoring";
import { RmApproval, RmHistory, RmStatistic } from "../pages/rm-approval";
import { System } from "../pages/system";
import { SystemCheck } from "../pages/system-check";
import {
  TacsHistory,
  TacsStatistic,
  TangoHistory,
  TangoStatistic,
} from "../pages/work-list";
import { MenuItem } from "../types";
import Sample from "./sample";
import SampleForm from "./sample-form";
import SampleGridLoading from "./sample-grid-loading";
import SampleGrid1 from "./sample-grid1";
import SampleGrid2 from "./sample-grid2";
import SampleGuide from "./sample-guide";
import SampleLoading from "./sample-loading";
import SampleTree from "./sample-tree";

export const sampleMenus: MenuItem[] = [
  {
    path: "/tango-statistic",
    label: "작업정보전송관리",
    element: TangoStatistic,
    auth: "1",
    subMenu: [
      {
        path: "/tango-statistic",
        label: "TANGO-EMS전송통계",
        element: TangoStatistic,
        auth: "1",
      },
      {
        path: "/tango-history",
        label: "TANGO-EMS전송이력",
        element: TangoHistory,
        auth: "1",
      },
      {
        path: "/tacs-statistic",
        label: "TACS-EMS전송통계",
        element: TacsStatistic,
        auth: "1",
      },
      {
        path: "/tacs-history",
        label: "TACS-EMS전송이력",
        element: TacsHistory,
        auth: "1",
      },
    ],
  },
  {
    path: "/rm-statistic",
    label: "RM승인정보전송관리",
    element: RmStatistic,
    auth: "1",
    subMenu: [
      {
        path: "/rm-statistic",
        label: "전송통계",
        element: RmStatistic,
        auth: "1",
      },
      {
        path: "/rm-history",
        label: "전송이력",
        element: RmHistory,
        auth: "1",
      },
      {
        path: "/rm-approval",
        label: "RM긴급승인",
        element: RmApproval,
        auth: "1",
      },
    ],
  },
  {
    path: "/audit-log",
    label: "감사이력조회",
    element: AuditLog,
    auth: "1",
  },
  {
    path: "/monitoring",
    label: "작업명령어감시",
    element: Monitoring,
    auth: "1",
  },
  {
    path: "/system",
    label: "연동EMS관리",
    element: System,
    auth: "1",
  },
  {
    path: "/eqp-mgmt",
    label: "연동장비관리",
    element: EqpMgmt,
    auth: "1",
  },
  {
    path: "/apikey",
    label: "API키관리",
    element: Apikey,
    auth: "1",
  },
  {
    path: "/system-check",
    label: "연동시스템점검",
    element: SystemCheck,
    auth: "1",
    subMenu: [
      {
        path: "/system-check",
        label: "TANGO-SSO연동",
        element: SystemCheck,
        auth: "1",
      },
    ],
  },
  {
    path: "/code-group",
    label: "코드관리",
    element: CodeGroup,
    auth: "1",
    subMenu: [
      {
        path: "/code-group",
        label: "코드그룹관리",
        element: CodeGroup,
        auth: "1",
      },
      {
        path: "/code",
        label: "코드값관리",
        element: Code,
        auth: "1",
      },
    ],
  },
  {
    path: "/account-mgmt",
    label: "사용자관리",
    element: AccountMgmt,
    auth: "1",
    subMenu: [
      {
        path: "/account-mgmt",
        label: "사용자계정관리",
        element: AccountMgmt,
        auth: "1",
      },
      {
        path: "/log-mgmt",
        label: "사용자이력",
        element: LogMgmt,
        auth: "1",
      },
      {
        path: "/access-statistic",
        label: "접속이력통계",
        element: AccessStatistic,
        auth: "1",
      },
      {
        path: "/auth-mgmt",
        label: "메뉴권한관리",
        element: AuthMgmt,
        auth: "1",
      },
    ],
  },
  {
    path: "/sample",
    label: "Sample",
    element: Sample,
    auth: "1",
    subMenu: [
      {
        path: "/sample",
        label: "Sample Page",
        element: Sample,
        auth: "1",
      },
      {
        path: "/sample-tree",
        label: "Sample Tree",
        element: SampleTree,
        auth: "1",
      },
      {
        path: "/sample-grid1",
        label: "Sample Grid1",
        element: SampleGrid1,
        auth: "1",
      },
      {
        path: "/sample-grid2",
        label: "Sample Grid2",
        element: SampleGrid2,
        auth: "1",
      },
      {
        path: "/sample-form",
        label: "Sample Form",
        element: SampleForm,
        auth: "1",
      },
      {
        path: "/sample-loading",
        label: "Sample Loading",
        element: SampleLoading,
        auth: "1",
      },
      {
        path: "/sample-grid-loading",
        label: "Sample Grid Loading",
        element: SampleGridLoading,
        auth: "1",
      },
      {
        path: "/sample-guide",
        label: "Sample Guide",
        element: SampleGuide,
        auth: "1",
      },
    ],
  },
];
