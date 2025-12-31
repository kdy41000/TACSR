import { useMemo } from "react";
import { useLocation } from "react-router-dom";
import { useMenuStore } from "../store";

export const useBreadcrumbs = () => {
  const location = useLocation();
  const { menus } = useMenuStore();

  const breadcrumbs = useMemo(() => {
    const path = location.pathname;
    let crumb: string[] = ["TACS"];

    const findMenu = (
      menuList: typeof menus,
      currentPath: string
    ): string[] | null => {
      for (const menu of menuList) {
        if (menu.path === currentPath) {
          if (menu.subMenu && menu.subMenu.length > 0) {
            return [menu.label, menu.subMenu[0].label];
          }
          return [menu.label];
        }

        if (menu.subMenu) {
          const sub = findMenu(menu.subMenu, currentPath);
          if (sub) {
            return [menu.label, ...sub];
          }
        }
      }
      return null;
    };

    const result = findMenu(menus, path);
    if (result) {
      crumb = [...crumb, ...result];
    }

    return crumb;
  }, [location.pathname, menus]);

  return breadcrumbs;
};
