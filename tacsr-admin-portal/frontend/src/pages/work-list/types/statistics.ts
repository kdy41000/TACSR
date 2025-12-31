export interface TacsStat {
  statCd: "Y" | "N" | "TOTAL";
  access: number;
  core: number;
  etc: number;
  total: number;
}

export type TacsTypeKeys = Exclude<keyof TacsStat, "statCd">;

export interface TangoStat {
  statCd: "Y" | "N" | "TOTAL";
  total: number;
}

export type TangoTypeKeys = Exclude<keyof TangoStat, "statCd">;
