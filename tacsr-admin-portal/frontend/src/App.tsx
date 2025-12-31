import { BrowserRouter as Router } from "react-router-dom";
import { AppRoutes } from "./routes";
import { Suspense } from "react";
import { Alert } from "./components/modal";
import { Loading } from "./components/ui";

const App: React.FC = () => {
  return (
    <Router>
      <Suspense fallback={<Loading />}>
        <AppRoutes />
      </Suspense>
      <Alert />
      <Loading />
    </Router>
  );
};

export default App;
