import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { useLoadingStore } from "../store";

export const GlobalLoadingReset: React.FC = () => {
  const location = useLocation();
  const setLoading = useLoadingStore((s) => s.setLoading);

  useEffect(() => {
    setLoading(false);
  }, [location.pathname]);

  return null;
};
