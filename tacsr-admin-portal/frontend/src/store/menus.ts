import { create } from "zustand";
import { ApiRes, MenuItem } from "../types";
import axios from "axios";
import { componentMap } from "../routes";

interface MenuStore {
  menus: MenuItem[];
  setMenus: (menus: MenuItem[]) => void;
  fetchMenus: () => Promise<void>;
}

export const useMenuStore = create<MenuStore>((set) => ({
  menus: [],
  setMenus: (menus: any) => set({ menus }),
  fetchMenus: async () => {
    const res = await axios.post<ApiRes>("/api/menu/menus");
    if (res && res.data.success) {
      const mapServerMenu = (menu: any): MenuItem => ({
        label: menu.menuName,
        path: menu.path,
        element: componentMap[menu.component] || (() => null),
        auth: menu.menuAuth,
        subMenu: (menu.subMenu as any[])?.map(mapServerMenu),
      });

      const mappedMenus = res.data.result.map(mapServerMenu);

      set({ menus: mappedMenus });
    }
  },
}));
