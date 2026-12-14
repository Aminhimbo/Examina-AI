import { createRoot } from "react-dom/client";
import "@fontsource-variable/vazirmatn";
import "./globals.css";
import type { ComponentType } from "react";
const pages = import.meta.glob<{ default: ComponentType }>([
  "./page.tsx",
  "./admin/page.tsx",
]);
const load =
  pages[
    location.pathname.startsWith("/admin") ? "./admin/page.tsx" : "./page.tsx"
  ];
load().then(({ default: Page }) =>
  createRoot(document.getElementById("root")!).render(<Page />),
);
