import { SelectboxOption } from "../types";

export const resultOptions: SelectboxOption[] = [
  { label: "성공", value: "Y" },
  { label: "실패", value: "N" },
];

export const emsExpStatOptions: SelectboxOption[] = [
  { label: "전송성공", value: "Y" },
  { label: "전송실패", value: "N" },
];

export const workDateType: SelectboxOption[] = [
  { label: "TACS 수집시간", value: "workEvntDtm" },
  { label: "작업 시작시간", value: "workStaDate" },
];

export const auditDateType: SelectboxOption[] = [
  { label: "TACS 처리시간", value: "evntDtm" },
  { label: "명령어 실행시간", value: "rtAprvWorkStaDtm" },
];

export const optionsYn: SelectboxOption[] = [
  { label: "Y", value: "Y" },
  { label: "N", value: "N" },
];
