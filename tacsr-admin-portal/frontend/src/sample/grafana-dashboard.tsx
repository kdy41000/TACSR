import React from "react";

interface GrafanaDashboardProps {
  url?: string;
  width?: string;
  height?: string;
}

const GrafanaDashboard: React.FC<GrafanaDashboardProps> = () => {
  return (
    <iframe
      src={"http://localhost:3000/goto/1j7UQ9XNR?orgId=1"}
      width="100%"
      height="100%"
      style={{ border: "none", flex: 1 }}
    />
  );
};

export default GrafanaDashboard;
