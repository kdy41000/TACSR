import { Routes, Route, Navigate, useNavigate } from "react-router-dom";
import { useEffect } from "react";
import { Login, NotFound } from "../pages";
import { ProtectedRoute, ProtectedLayout, RouteLogger } from ".";
import { useAuthStore, useLoadingStore, useMenuStore } from "../store";
import { MenuItem } from "../types";

export const AppRoutes: React.FC = () => {
  const { authenticated, validateToken } = useAuthStore();
  const { menus } = useMenuStore();
  const { setLoading } = useLoadingStore();
  const navigate = useNavigate();

  useEffect(() => {
    const init = async () => {
      setLoading(true);
      const result = await validateToken();
      if (!result) {
        navigate("/login", { replace: true });
        setLoading(false);
        return;
      }
      await useMenuStore.getState().fetchMenus();
      setLoading(false);
    };
    init();
  }, []);

  const menuList = [...menus];
  const firstMenuPath = menuList.length > 0 ? menuList[0].path : "/notfound";

  const renderRoutes = (menuList: MenuItem[]): React.ReactElement[] => {
    return menuList.flatMap((menu) => {
      const routes: React.ReactElement[] = [
        <Route key={menu.path} path={menu.path} element={<menu.element />} />,
      ];

      if (menu.subMenu && menu.subMenu.length > 0) {
        routes.push(...renderRoutes(menu.subMenu));
      }

      return routes;
    });
  };

  if (authenticated === null || (authenticated && menus.length === 0)) {
    return null;
  }

  return (
    <>
      <RouteLogger menuList={menuList} />
      <Routes>
        <Route
          path="/"
          element={
            authenticated ? <Navigate to={firstMenuPath} replace /> : <Login />
          }
        />
        <Route
          path="/login"
          element={
            authenticated ? <Navigate to={firstMenuPath} replace /> : <Login />
          }
        />
        <Route element={<ProtectedRoute />}>
          <Route element={<ProtectedLayout />}>{renderRoutes(menuList)}</Route>
        </Route>
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
};
