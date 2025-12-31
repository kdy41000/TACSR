import React from "react";

import {
  Sample,
  SampleTree,
  SampleGrid1,
  SampleGrid2,
  SampleForm,
  SampleGridLoading,
  SampleLoading,
  SampleGuide,
} from "../sample";
import {
  TacsHistory,
  TacsStatistic,
  TangoHistory,
  TangoStatistic,
} from "../pages/work-list";
import { RmApproval, RmHistory, RmStatistic } from "../pages/rm-approval";
import { AuditLog } from "../pages/audit-log";
import { Monitoring } from "../pages/monitoring";
import { System } from "../pages/system";
import { EqpMgmt } from "../pages/eqp-mgmt";
import { Apikey } from "../pages/apikey";
import { SystemCheck } from "../pages/system-check";
import { CodeGroup, Code } from "../pages/code-mgmt";
import {
  AccessStatistic,
  AccountMgmt,
  AuthMgmt,
  LogMgmt,
} from "../pages/account";

export const componentMap: Record<string, React.ComponentType> = {
  TangoStatistic,
  TangoHistory,
  TacsStatistic,
  TacsHistory,
  RmStatistic,
  RmHistory,
  RmApproval,
  AuditLog,
  Monitoring,
  System,
  EqpMgmt,
  Apikey,
  SystemCheck,
  CodeGroup,
  Code,
  AccountMgmt,
  LogMgmt,
  AccessStatistic,
  AuthMgmt,
  Sample,
  SampleTree,
  SampleGrid1,
  SampleGrid2,
  SampleForm,
  SampleLoading,
  SampleGridLoading,
  SampleGuide,
};
