import { Outlet } from "react-router-dom";
import { Layout } from "../components/layout";

export const ProtectedLayout: React.FC = () => (
  <Layout>
    <Outlet />
  </Layout>
);
