import { useLocation } from "react-router-dom";
import { useBreadcrumbs } from "./breadcrumbs";
import { ActionType, MenuAccess } from "../types";
import { $axios } from "../api";

export const useActionLogger = () => {
  const location = useLocation();
  const breadcrumbs = useBreadcrumbs();

  const action = async (
    actionType: ActionType,
    searchValue: any | null,
    fn: () => void
  ) => {
    const params = {
      path: location.pathname,
      menuName: breadcrumbs.join(" > "),
      actionType,
      searchValue: JSON.stringify(searchValue),
    };
    await $axios.post("/menu/access", params as MenuAccess);
    fn();
  };

  return { action };
};
