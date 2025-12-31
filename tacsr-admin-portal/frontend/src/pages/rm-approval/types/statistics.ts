export interface RmStat {
  statCd: "Y" | "N" | "TOTAL";
  r001: number;
  r002: number;
  r003: number;
  r004: number;
  r005: number;
  total: number;
}
export type RmTypeKeys = Exclude<keyof RmStat, "statCd">;
