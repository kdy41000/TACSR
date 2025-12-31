import React from "react";
import { useLoadingStore } from "../store";
import { Button } from "../components/ui";

const SampleLoading: React.FC = () => {
  const { setLoading } = useLoadingStore();

  const onLoading = () => {
    setLoading(true);
  };

  return (
    <>
      <Button label={"onLoading"} onClick={onLoading} variant={"primary"} />
    </>
  );
};

export default SampleLoading;
