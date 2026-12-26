import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import "./styles/fonts.css";
import "./styles/base.css";
import "./styles/sections.css";
import "./styles/work.css";
import "./styles/responsive.css";

const container = document.getElementById("root");
if (!container) throw new Error("Root element #root was not found");

createRoot(container).render(
  <StrictMode>
    <App />
  </StrictMode>
);
