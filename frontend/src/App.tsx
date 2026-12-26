import { useLayoutEffect } from "react";

import AppRoutes from "./routes";
import { applyTheme, getInitialTheme } from "./hooks/useTheme";

function App() {
  // Apply the stored theme before the first paint to avoid a flash.
  useLayoutEffect(() => {
    applyTheme(getInitialTheme());
  }, []);

  return <AppRoutes />;
}

export default App;
