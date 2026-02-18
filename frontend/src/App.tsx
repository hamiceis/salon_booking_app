import { RouterProvider } from "@tanstack/react-router";
import { router } from "./router";
import ErrorBoundary from "./components/ErrorBoundary";
import "./index.css";
import { ThemeProvider } from "./contexts/ThemeContext";

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <RouterProvider router={router} />
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
