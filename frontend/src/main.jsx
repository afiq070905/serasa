import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App.jsx";
import ErrorBoundary from "./components/ErrorBoundary.jsx";
import { SoundProvider } from "./sound/SoundProvider.jsx";
import "./index.css";
import "./features.css";
import "./polish.css";
import "./dark.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <ErrorBoundary>
      <BrowserRouter>
        <SoundProvider>
          <App />
        </SoundProvider>
      </BrowserRouter>
    </ErrorBoundary>
  </React.StrictMode>
);
