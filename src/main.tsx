import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import CloneApp from "./clone/CloneApp";
import "./styles/fonts.css";
import "./styles/base.css";
import "./styles/sections.css";
import "./styles/work.css";
import "./styles/responsive.css";
import "./clone/clone.css";

const container = document.getElementById("root");
if (!container) throw new Error("Root element #root was not found");

const params = new URLSearchParams(window.location.search);
const path = window.location.pathname.replace(/\/+$/, "");
const isClassic = path === "/classic" || params.get("classic") === "1";

document.documentElement.dataset.mode = isClassic ? "classic" : "clone";
document.documentElement.classList.toggle("is-classic", isClassic);
document.body.classList.toggle("is-classic", isClassic);

createRoot(container).render(
  <StrictMode>
    {isClassic ? <App /> : <CloneApp />}
  </StrictMode>
);
