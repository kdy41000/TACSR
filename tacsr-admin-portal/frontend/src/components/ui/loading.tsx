import React from "react";
import { useLoadingStore } from "../../store";

const Loading: React.FC = () => {
  const loading = useLoadingStore((state) => state.loading);

  if (!loading) return null;

  return (
    <div className="mu-preloader-wrap">
      <div className="mu-preloader loder-dotted" />
    </div>
  );
};

export default Loading;
