import { create } from "zustand";
import { $axios } from "../api";
import { ApiRes, GetCodeList } from "../types";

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
    const params: GetCodeList = {
      codeGroup,
    };
    const res = await $axios.post<ApiRes>("/common/getCodeList", params);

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

    const res = await $axios.post<ApiRes>("/rmApproval/eqpClList");

    if (res.data?.success) {
      set({
        codes: { ...codes, ["EQP_CL"]: res.data.result },
      });
    }
  },
  fetchCodeGroupList: async () => {
    const res = await $axios.post<ApiRes>("/codeMgmt/codeGroupList", {});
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
