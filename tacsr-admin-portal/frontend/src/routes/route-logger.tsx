import { useLocation, useNavigationType } from "react-router-dom";
import { useEffect } from "react";
import { MenuItem } from "../types";
import { $axios } from "../api";
import { useBreadcrumbs } from "../hooks/breadcrumbs";

interface RouteLoggerProps {
  menuList: MenuItem[];
}

export const RouteLogger: React.FC<RouteLoggerProps> = ({ menuList }) => {
  const location = useLocation();
  const navigationType = useNavigationType();
  const breadcrumbs = useBreadcrumbs();

  const accessMenu = async (pathname: string) => {
    const menuName = breadcrumbs.join(" > ");

    await $axios.post("/menu/access", {
      path: pathname,
      menuName: menuName,
    });
  };

  useEffect(() => {
    const isPathMatched = (menu: any, path: string): boolean => {
      if (path.startsWith(menu.path)) return true;
      if (menu.subMenu) {
        return menu.subMenu.some((sub: any) => isPathMatched(sub, path));
      }
      return false;
    };

    if (!menuList || menuList.length === 0) return;

    const matched = menuList.some((menu: any) =>
      isPathMatched(menu, location.pathname)
    );
    if (!matched) return;
    if (navigationType === "POP") return;

    accessMenu(location.pathname);
  }, [location, menuList]);

  return null;
};
