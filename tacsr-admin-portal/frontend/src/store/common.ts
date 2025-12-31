import { create } from "zustand";
import { $axios } from "../api";

interface CommonState {
  codes: Record<string, any[]>;
  codeGroups: any[];
  fetchCodeList: (codeGroup: string) => Promise<void>;
  fetchEqpClList: () => Promise<void>;
  fetchCodeGroupList: () => Promise<void>;
}

export const useCommonStore = create<CommonState>((set, get) => ({
  codes: {},
  codeGroups: [],
  fetchCodeList: async (codeGroup: string) => {
    const codes = get().codes;
    if (codes[codeGroup]) return;

    const res = await $axios.post("/common/getCodeList", { codeGroup });

    if (res.data?.success) {
      const formatted = res.data.result.map((item: any) => ({
        label: item.cdValue,
        value: item.cdId,
      }));

      set({
        codes: { ...codes, [codeGroup]: formatted },
      });
    }
  },
  fetchEqpClList: async () => {
    const codes = get().codes;
    if (codes["EQP_CL"]) return;

    const res = await $axios.post("/rmApproval/eqpClList");

    if (res.data?.success) {
      set({
        codes: { ...codes, ["EQP_CL"]: res.data.result },
      });
    }
  },
  fetchCodeGroupList: async () => {
    const res = await $axios.post("/codeMgmt/codeGroupList", {});
    if (res.data?.success) {
      const formatted = res.data.result.map((item: any) => ({
        label: item.grpNm,
        value: item.cdGrpId,
      }));
      set({
        codeGroups: formatted,
      });
    }
  },
}));
